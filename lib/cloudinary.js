import crypto from "node:crypto";
import { inferMainCollection, MAIN_COLLECTION_KEYS } from "@/data/gallery";

export const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB (safe for Netlify serverless payloads)
export const ALLOWED_MIME_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const CLOUDINARY_GALLERY_TAG = "decor-gallery";
export const CLOUDINARY_CACHE_TAG = "cloudinary-gallery";
const DEFAULT_REVALIDATE_SECONDS = 120;
const MAX_PAGINATION_PAGES = 20; // Up to 10,000 images (500 per page)

export function getCloudinaryConfigStatus() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  const missing = [];
  if (!cloudName) missing.push("CLOUDINARY_CLOUD_NAME");
  if (!apiKey) missing.push("CLOUDINARY_API_KEY");
  if (!apiSecret) missing.push("CLOUDINARY_API_SECRET");

  return {
    configured: missing.length === 0,
    missing,
  };
}

/**
 * Validates image size, claimed MIME type, and actual binary magic bytes.
 */
export function validateImageBuffer(buffer, mimeType) {
  if (!buffer || buffer.length === 0) {
    return { valid: false, error: "Uploaded file is empty." };
  }
  if (buffer.length > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: "Image exceeds the 4 MB maximum file size limit.",
    };
  }
  const extension = ALLOWED_MIME_TYPES[mimeType];
  if (!extension) {
    return {
      valid: false,
      error: "Unsupported file format. Please upload a JPG, PNG, or WebP image.",
    };
  }

  if (mimeType === "image/jpeg") {
    const isJpeg =
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
    if (!isJpeg) {
      return { valid: false, error: "File content is not a valid JPEG image." };
    }
  } else if (mimeType === "image/png") {
    const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const isPng =
      buffer.length >= 8 && pngSig.every((byte, idx) => buffer[idx] === byte);
    if (!isPng) {
      return { valid: false, error: "File content is not a valid PNG image." };
    }
  } else if (mimeType === "image/webp") {
    const isWebp =
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP";
    if (!isWebp) {
      return { valid: false, error: "File content is not a valid WebP image." };
    }
  }

  return { valid: true, extension };
}

function slugifySegment(value) {
  return (
    String(value || "design")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "design"
  );
}

/**
 * Sanitizes a productId so only safe characters are stored in Cloudinary context/paths.
 */
export function sanitizeProductId(value) {
  const cleaned = String(value || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "")
    .slice(0, 80);
  return cleaned || null;
}

/**
 * Escapes `\` `|` and `=` for Cloudinary Upload API `context` pipe-separated strings.
 */
export function escapeContextValue(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .replace(/=/g, "\\=")
    .replace(/[\r\n]+/g, " ")
    .slice(0, 950);
}

export function serializeContext(fields) {
  return Object.entries(fields)
    .filter(([, val]) => val !== undefined && val !== null && String(val) !== "")
    .map(([key, val]) => `${key}=${escapeContextValue(val)}`)
    .join("|");
}

/**
 * Generates a Cloudinary Upload/Destroy/Explicit SHA-1 signature.
 * Params with undefined/null/empty string are omitted before signing.
 */
export function signCloudinaryParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .filter(
      (k) =>
        params[k] !== undefined &&
        params[k] !== null &&
        String(params[k]) !== ""
    )
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${sorted}${apiSecret}`)
    .digest("hex");
}

function mapResourceToGalleryItem(resource) {
  const custom = resource?.context?.custom || {};
  const category = custom.category || "Traditional Thambulam";
  const mainCollection = inferMainCollection(category, custom.mainCollection);
  const name =
    custom.name ||
    resource?.display_name ||
    resource?.public_id ||
    "Dhavitara Design";
  const uploadedAt = custom.uploadedAt || resource?.created_at || null;
  const productId = sanitizeProductId(custom.productId) || resource.public_id;
  const parsedIndex = Number(custom.photoIndex);
  const photoIndex =
    Number.isFinite(parsedIndex) && parsedIndex >= 0 ? parsedIndex : 0;

  return {
    id: resource.public_id,
    publicId: resource.public_id,
    productId,
    photoIndex,
    mainCollection,
    name,
    category,
    clothType: custom.clothType ? custom.clothType : null,
    price: custom.price ? custom.price : null,
    imageUrl: resource.secure_url,
    image: resource.secure_url,
    alt: `${name} — ${category} (${mainCollection})`,
    description:
      custom.description ||
      `Handcrafted ${category} creation curated by Dhavitara – Beauty of Tradition.`,
    featured: custom.featured === "true",
    tag: custom.tag || "New Arrival",
    uploadedAt,
    isSample: false,
    source: "cloudinary",
  };
}

/**
 * Factory creating a Cloudinary store bound to fetchImpl for deterministic unit testing.
 */
export function createCloudinaryStore({
  cloudName,
  apiKey,
  apiSecret,
  fetchImpl = fetch,
}) {
  const apiBase = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}`;
  const authHeader = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`;

  /**
   * Lists all tagged gallery images across all pages (supports > 500 images via next_cursor).
   */
  async function listImages({ bypassCache = false } = {}) {
    const items = [];
    let nextCursor = null;

    for (let page = 0; page < MAX_PAGINATION_PAGES; page++) {
      const url = new URL(`${apiBase}/resources/image/tags/${CLOUDINARY_GALLERY_TAG}`);
      url.searchParams.set("context", "true");
      url.searchParams.set("tags", "true");
      url.searchParams.set("max_results", "500");
      if (nextCursor) {
        url.searchParams.set("next_cursor", nextCursor);
      }

      const fetchOptions = {
        headers: {
          Authorization: authHeader,
        },
        ...(bypassCache
          ? { cache: "no-store" }
          : {
              next: {
                tags: [CLOUDINARY_CACHE_TAG],
                revalidate: DEFAULT_REVALIDATE_SECONDS,
              },
            }),
      };

      const res = await fetchImpl(url.toString(), fetchOptions);
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        if (res.status === 420 || res.status === 429) {
          throw new Error(
            "Cloudinary Admin API hourly rate limit reached. Please retry shortly."
          );
        }
        throw new Error(
          errBody?.error?.message ||
            `Cloudinary list request failed (${res.status}).`
        );
      }

      const data = await res.json();
      const resources = Array.isArray(data?.resources) ? data.resources : [];
      for (const resource of resources) {
        if (resource?.secure_url && resource?.public_id) {
          items.push(mapResourceToGalleryItem(resource));
        }
      }

      nextCursor = data?.next_cursor || null;
      if (!nextCursor) break;
    }

    items.sort((a, b) => {
      const timeA = a.uploadedAt ? Date.parse(a.uploadedAt) : 0;
      const timeB = b.uploadedAt ? Date.parse(b.uploadedAt) : 0;
      return timeB - timeA;
    });

    return items;
  }

  /**
   * Uploads an image to Cloudinary via the signed Upload API
   * and attaches metadata cleanly via `context` and `tags`.
   */
  async function uploadImage({
    buffer,
    mimeType,
    mainCollection = MAIN_COLLECTION_KEYS.THAMBULAM,
    productId = null,
    photoIndex = 0,
    name,
    category,
    clothType = "",
    price = null,
    description = "",
    tag = null,
    featured = false,
  }) {
    const validation = validateImageBuffer(buffer, mimeType);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const cleanName = name.trim();
    const cleanCategory = category.trim();
    const cleanMainCollection = inferMainCollection(cleanCategory, mainCollection);
    const cleanClothType = clothType ? String(clothType).trim() : "";
    const cleanPrice = price ? String(price).trim() : "";
    const cleanDescription =
      description?.trim() ||
      `Handcrafted ${cleanCategory} creation curated by Dhavitara – Beauty of Tradition.`;
    const cleanTag = tag ? String(tag).trim() : "New Arrival";
    const uploadedAt = new Date().toISOString();

    const publicId = `cld-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    const resolvedProductId = sanitizeProductId(productId) || publicId;
    const resolvedPhotoIndex =
      Number.isFinite(Number(photoIndex)) && Number(photoIndex) >= 0
        ? Math.floor(Number(photoIndex))
        : 0;

    const assetFolder = `decor-gallery/${slugifySegment(cleanMainCollection)}/${slugifySegment(cleanCategory)}`;
    const timestamp = Math.floor(Date.now() / 1000);

    const contextString = serializeContext({
      productId: resolvedProductId,
      photoIndex: String(resolvedPhotoIndex),
      mainCollection: cleanMainCollection,
      name: cleanName,
      category: cleanCategory,
      clothType: cleanClothType,
      price: cleanPrice,
      description: cleanDescription,
      tag: cleanTag,
      featured: featured ? "true" : "false",
      uploadedAt,
    });

    const paramsToSign = {
      asset_folder: assetFolder,
      context: contextString,
      display_name: cleanName,
      public_id: publicId,
      tags: CLOUDINARY_GALLERY_TAG,
      timestamp,
    };

    const signature = signCloudinaryParams(paramsToSign, apiSecret);

    const formData = new FormData();
    const blob = new Blob([buffer], { type: mimeType });
    formData.append("file", blob, `${publicId}.${validation.extension}`);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("signature", signature);
    formData.append("public_id", publicId);
    formData.append("asset_folder", assetFolder);
    formData.append("display_name", cleanName);
    formData.append("tags", CLOUDINARY_GALLERY_TAG);
    formData.append("context", contextString);

    const res = await fetchImpl(`${apiBase}/image/upload`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data?.error?.message || `Cloudinary upload failed (${res.status}).`
      );
    }

    return {
      id: data.public_id,
      publicId: data.public_id,
      productId: resolvedProductId,
      photoIndex: resolvedPhotoIndex,
      mainCollection: cleanMainCollection,
      name: cleanName,
      category: cleanCategory,
      clothType: cleanClothType || null,
      price: cleanPrice || null,
      imageUrl: data.secure_url,
      image: data.secure_url,
      alt: `${cleanName} — ${cleanCategory} (${cleanMainCollection})`,
      description: cleanDescription,
      featured: Boolean(featured),
      tag: cleanTag,
      uploadedAt,
      isSample: false,
      source: "cloudinary",
    };
  }

  /**
   * Updates metadata (`context` and `tags`) for an existing Cloudinary asset
   * via the signed Upload API `explicit` endpoint.
   */
  async function updateImage(
    publicId,
    {
      productId = null,
      photoIndex = null,
      mainCollection,
      name,
      category,
      clothType = "",
      price = null,
      description = "",
      tag = null,
      featured = false,
      uploadedAt = null,
    }
  ) {
    const cleanName = String(name || "").trim();
    const cleanCategory = String(category || "").trim();
    const cleanMainCollection = inferMainCollection(cleanCategory, mainCollection);
    const cleanClothType = clothType ? String(clothType).trim() : "";
    const cleanPrice = price ? String(price).trim() : "";
    const cleanDescription =
      String(description || "").trim() ||
      `Handcrafted ${cleanCategory} creation curated by Dhavitara – Beauty of Tradition.`;
    const cleanTag = tag ? String(tag).trim() : "New Arrival";
    const resolvedUploadedAt = uploadedAt || new Date().toISOString();
    const resolvedProductId = sanitizeProductId(productId) || publicId;
    const resolvedPhotoIndex =
      photoIndex !== null &&
      photoIndex !== undefined &&
      Number.isFinite(Number(photoIndex)) &&
      Number(photoIndex) >= 0
        ? Math.floor(Number(photoIndex))
        : undefined;

    const contextString = serializeContext({
      productId: resolvedProductId,
      ...(resolvedPhotoIndex !== undefined
        ? { photoIndex: String(resolvedPhotoIndex) }
        : {}),
      mainCollection: cleanMainCollection,
      name: cleanName,
      category: cleanCategory,
      clothType: cleanClothType,
      price: cleanPrice,
      description: cleanDescription,
      tag: cleanTag,
      featured: featured ? "true" : "false",
      uploadedAt: resolvedUploadedAt,
    });

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = {
      context: contextString,
      public_id: publicId,
      tags: CLOUDINARY_GALLERY_TAG,
      timestamp,
      type: "upload",
    };
    const signature = signCloudinaryParams(paramsToSign, apiSecret);

    const body = new URLSearchParams({
      public_id: publicId,
      type: "upload",
      context: contextString,
      tags: CLOUDINARY_GALLERY_TAG,
      timestamp: String(timestamp),
      api_key: apiKey,
      signature,
    });

    const res = await fetchImpl(`${apiBase}/image/explicit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(
        data?.error?.message || `Cloudinary update failed (${res.status}).`
      );
    }

    if (!data?.public_id || !data?.secure_url) {
      return null;
    }

    return {
      id: data.public_id,
      publicId: data.public_id,
      productId: resolvedProductId,
      photoIndex: resolvedPhotoIndex ?? 0,
      mainCollection: cleanMainCollection,
      name: cleanName,
      category: cleanCategory,
      clothType: cleanClothType || null,
      price: cleanPrice || null,
      imageUrl: data.secure_url,
      image: data.secure_url,
      alt: `${cleanName} — ${cleanCategory} (${cleanMainCollection})`,
      description: cleanDescription,
      featured: Boolean(featured),
      tag: cleanTag,
      uploadedAt: resolvedUploadedAt,
      isSample: false,
      source: "cloudinary",
    };
  }

  /**
   * Deletes an asset from Cloudinary via the signed Upload API `destroy` endpoint.
   */
  async function deleteImage(publicId) {
    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = {
      invalidate: "true",
      public_id: publicId,
      timestamp,
    };
    const signature = signCloudinaryParams(paramsToSign, apiSecret);

    const body = new URLSearchParams({
      public_id: publicId,
      invalidate: "true",
      timestamp: String(timestamp),
      api_key: apiKey,
      signature,
    });

    const res = await fetchImpl(`${apiBase}/image/destroy`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data?.error?.message || `Cloudinary delete failed (${res.status}).`
      );
    }

    if (data?.result === "not found") {
      return null;
    }

    return { deletedId: publicId, result: data?.result || "ok" };
  }

  return {
    listImages,
    uploadImage,
    updateImage,
    deleteImage,
  };
}

let cachedDefaultStore = null;

export function getCloudinaryStore() {
  const status = getCloudinaryConfigStatus();
  if (!status.configured) {
    throw new Error(
      `Cloudinary is not configured. Missing: ${status.missing.join(", ")}`
    );
  }

  if (!cachedDefaultStore) {
    cachedDefaultStore = createCloudinaryStore({
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      apiSecret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  return cachedDefaultStore;
}
