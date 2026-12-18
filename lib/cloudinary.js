import crypto from "node:crypto";
import {
  DEFAULT_COLLECTION_COVER_FALLBACK,
  getCollectionHref,
  inferMainCollection,
  MAIN_COLLECTION_KEYS,
  slugifyCollectionName,
} from "@/data/gallery";

export const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB (safe for Netlify serverless payloads)
export const ALLOWED_MIME_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const CLOUDINARY_GALLERY_TAG = "decor-gallery";
export const CLOUDINARY_CACHE_TAG = "cloudinary-gallery";
export const CLOUDINARY_COLLECTION_TAG = "decor-collection";
export const CLOUDINARY_COLLECTION_CACHE_TAG = "cloudinary-collections";

const DEFAULT_REVALIDATE_SECONDS = 120;
const MAX_PAGINATION_PAGES = 20; // Up to 10,000 images (500 per page)

const PLACEHOLDER_PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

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
 * Sanitizes a collectionId so only safe characters are stored in Cloudinary context/paths.
 */
export function sanitizeCollectionId(value) {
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
 * Encodes an array of labels safely into up to two context fields without truncation risk.
 */
function encodeStringListFields(list = []) {
  const clean = [];
  const seen = new Set();
  for (const item of Array.isArray(list) ? list : []) {
    const val = String(item || "").trim();
    if (val && val.toLowerCase() !== "all" && !seen.has(val.toLowerCase())) {
      seen.add(val.toLowerCase());
      clean.push(val);
    }
  }

  const chunk1 = [];
  const chunk2 = [];
  for (const item of clean) {
    const candidate = JSON.stringify([...chunk1, item]);
    if (candidate.length <= 860 && chunk2.length === 0) {
      chunk1.push(item);
    } else if (JSON.stringify([...chunk2, item]).length <= 860) {
      chunk2.push(item);
    }
  }

  return {
    primary: JSON.stringify(chunk1),
    overflow: chunk2.length > 0 ? JSON.stringify(chunk2) : "",
  };
}

function parseStringListFields(primaryRaw, overflowRaw) {
  const parsePart = (raw) => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v || "").trim()).filter(Boolean);
      }
    } catch {
      return String(raw)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    }
    return [];
  };

  const merged = [...parsePart(primaryRaw), ...parsePart(overflowRaw)];
  const seen = new Set();
  const unique = [];
  for (const item of merged) {
    if (item && item.toLowerCase() !== "all" && !seen.has(item.toLowerCase())) {
      seen.add(item.toLowerCase());
      unique.push(item);
    }
  }
  return unique;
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
  const mainCollection =
    (custom.mainCollection && String(custom.mainCollection).trim()) ||
    inferMainCollection(category);
  const collectionId = sanitizeCollectionId(custom.collectionId) || null;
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
    collectionId,
    mainCollection,
    name,
    category,
    clothType: custom.clothType ? custom.clothType : null,
    price: custom.price ? custom.price : null,
    imageUrl: resource.secure_url,
    image: resource.secure_url,
    alt: `${name} — ${category} (${mainCollection})`,
    description: custom.description || "",
    featured: custom.featured === "true",
    archived: custom.archived === "true",
    tag: custom.tag || "",
    uploadedAt,
    isSample: false,
    source: "cloudinary",
  };
}

function mapResourceToCollection(resource) {
  const custom = resource?.context?.custom || {};
  const collectionId =
    sanitizeCollectionId(custom.collectionId) || resource.public_id;
  const name =
    custom.name || resource?.display_name || "Untitled Collection";
  const slug = custom.slug || slugifyCollectionName(name);
  const usesClothType = custom.usesClothType === "true";
  const fieldLabel =
    custom.fieldLabel || (usesClothType ? "Cloth Type" : "Subcategory");
  const isCustom =
    !collectionId.startsWith("col-thambulam") &&
    !collectionId.startsWith("col-antique-jewellery") &&
    !collectionId.startsWith("col-sarees") &&
    !collectionId.startsWith("col-kurta-sets");
  const rawCoverUrl =
    custom.coverImageUrl && String(custom.coverImageUrl).trim();
  const hasLegacyPlaceholderCover =
    isCustom && rawCoverUrl === DEFAULT_COLLECTION_COVER_FALLBACK;
  const coverImage = hasLegacyPlaceholderCover
    ? ""
    : rawCoverUrl ||
      resource.secure_url ||
      (isCustom ? "" : DEFAULT_COLLECTION_COVER_FALLBACK);
  const parsedSort = Number(custom.sortOrder);

  const mapped = {
    publicId: resource.public_id,
    collectionId,
    slug,
    name,
    title: custom.title || name,
    shortLabel: custom.shortLabel || name,
    cardTitle: custom.cardTitle || name,
    eyebrow: custom.eyebrow || "Dhavitara Curated Collection",
    subtitle: custom.subtitle || "",
    description:
      custom.description ||
      `Explore handcrafted ${name} designs curated by Dhavitara – Beauty of Tradition.`,
    coverImage,
    coverPublicId: custom.coverImageUrl ? null : resource.public_id,
    subcategories: parseStringListFields(
      custom.subcategories,
      custom.subcategories2
    ),
    fieldLabel,
    usesClothType,
    sortOrder: Number.isFinite(parsedSort) ? parsedSort : 100,
    previousNames: parseStringListFields(custom.previousNames, null),
    deleted: custom.deleted === "true",
    updatedAt: custom.updatedAt || resource.created_at || null,
    isCustom,
  };

  mapped.href = getCollectionHref(mapped);
  return mapped;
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

  async function fetchResourcesByTag(
    tag,
    cacheTag,
    { bypassCache = false } = {}
  ) {
    const resources = [];
    let nextCursor = null;

    for (let page = 0; page < MAX_PAGINATION_PAGES; page++) {
      const url = new URL(`${apiBase}/resources/image/tags/${tag}`);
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
                tags: [cacheTag],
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
      const pageResources = Array.isArray(data?.resources) ? data.resources : [];
      for (const resource of pageResources) {
        if (resource?.secure_url && resource?.public_id) {
          resources.push(resource);
        }
      }

      nextCursor = data?.next_cursor || null;
      if (!nextCursor) break;
    }

    return resources;
  }

  /**
   * Lists all tagged gallery product images across all pages.
   */
  async function listImages({ bypassCache = false } = {}) {
    const resources = await fetchResourcesByTag(
      CLOUDINARY_GALLERY_TAG,
      CLOUDINARY_CACHE_TAG,
      { bypassCache }
    );
    const items = resources.map(mapResourceToGalleryItem);

    items.sort((a, b) => {
      const timeA = a.uploadedAt ? Date.parse(a.uploadedAt) : 0;
      const timeB = b.uploadedAt ? Date.parse(b.uploadedAt) : 0;
      return timeB - timeA;
    });

    return items;
  }

  /**
   * Lists all dynamic collection records stored in Cloudinary under `decor-collection`.
   */
  async function listCollections({ bypassCache = false } = {}) {
    const resources = await fetchResourcesByTag(
      CLOUDINARY_COLLECTION_TAG,
      CLOUDINARY_COLLECTION_CACHE_TAG,
      { bypassCache }
    );
    const collections = resources.map(mapResourceToCollection);

    collections.sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      const timeA = a.updatedAt ? Date.parse(a.updatedAt) : 0;
      const timeB = b.updatedAt ? Date.parse(b.updatedAt) : 0;
      return timeA - timeB;
    });

    return collections;
  }

  /**
   * Uploads a product image to Cloudinary via the signed Upload API.
   */
  async function uploadImage({
    buffer,
    mimeType,
    collectionId = null,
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
    archived = false,
  }) {
    const validation = validateImageBuffer(buffer, mimeType);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const cleanName = name.trim();
    const cleanCategory = category.trim();
    const cleanCollectionId = sanitizeCollectionId(collectionId);
    const cleanMainCollection =
      mainCollection && String(mainCollection).trim()
        ? String(mainCollection).trim()
        : inferMainCollection(cleanCategory);
    const cleanClothType = clothType ? String(clothType).trim() : "";
    const cleanPrice = price ? String(price).trim() : "";
    const cleanDescription = description ? String(description).trim() : "";
    const cleanTag = tag ? String(tag).trim() : "";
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
      ...(cleanCollectionId ? { collectionId: cleanCollectionId } : {}),
      mainCollection: cleanMainCollection,
      name: cleanName,
      category: cleanCategory,
      clothType: cleanClothType,
      price: cleanPrice,
      description: cleanDescription,
      tag: cleanTag,
      featured: featured ? "true" : "false",
      archived: archived ? "true" : "false",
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
      collectionId: cleanCollectionId,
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
      archived: Boolean(archived),
      tag: cleanTag,
      uploadedAt,
      isSample: false,
      source: "cloudinary",
    };
  }

  /**
   * Updates metadata (`context` and `tags`) for an existing Cloudinary product asset.
   */
  async function updateImage(
    publicId,
    {
      productId = null,
      photoIndex = null,
      collectionId = null,
      mainCollection,
      name,
      category,
      clothType = "",
      price = null,
      description = "",
      tag = null,
      featured = false,
      archived = false,
      uploadedAt = null,
    }
  ) {
    const cleanName = String(name || "").trim();
    const cleanCategory = String(category || "").trim();
    const cleanCollectionId = sanitizeCollectionId(collectionId);
    const cleanMainCollection =
      mainCollection && String(mainCollection).trim()
        ? String(mainCollection).trim()
        : inferMainCollection(cleanCategory);
    const cleanClothType = clothType ? String(clothType).trim() : "";
    const cleanPrice = price ? String(price).trim() : "";
    const cleanDescription = String(description || "").trim();
    const cleanTag = tag ? String(tag).trim() : "";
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
      ...(cleanCollectionId ? { collectionId: cleanCollectionId } : {}),
      mainCollection: cleanMainCollection,
      name: cleanName,
      category: cleanCategory,
      clothType: cleanClothType,
      price: cleanPrice,
      description: cleanDescription,
      tag: cleanTag,
      featured: featured ? "true" : "false",
      archived: archived ? "true" : "false",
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
      collectionId: cleanCollectionId,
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
      archived: Boolean(archived),
      tag: cleanTag,
      uploadedAt: resolvedUploadedAt,
      isSample: false,
      source: "cloudinary",
    };
  }

  /**
   * Creates or updates a collection record in Cloudinary (`decor-collection`).
   * - If `replaceCoverBuffer` is given, uploads the new cover image and removes the previous asset if present.
   * - Otherwise, if `existingPublicId` exists, updates metadata in-place via `/image/explicit`.
   * - Otherwise, creates a tiny placeholder record storing `coverImageUrl` in context.
   */
  async function saveCollection({
    existingPublicId = null,
    replaceCoverBuffer = null,
    replaceCoverMimeType = null,
    collectionId,
    slug,
    name,
    title = "",
    shortLabel = "",
    cardTitle = "",
    eyebrow = "",
    subtitle = "",
    description = "",
    coverImageUrl = "",
    subcategories = [],
    fieldLabel = "Subcategory",
    usesClothType = false,
    sortOrder = 10,
    previousNames = [],
    deleted = false,
  }) {
    const cleanCollectionId =
      sanitizeCollectionId(collectionId) ||
      `col-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
    const cleanName = String(name || "").trim();
    const cleanSlug = slugifyCollectionName(slug || cleanName);
    const updatedAt = new Date().toISOString();

    const subcatFields = encodeStringListFields(subcategories);
    const prevNamesFields = encodeStringListFields(previousNames);

    const useUploadedCover = Boolean(replaceCoverBuffer && replaceCoverMimeType);
    let validation = null;
    if (useUploadedCover) {
      validation = validateImageBuffer(replaceCoverBuffer, replaceCoverMimeType);
      if (!validation.valid) {
        throw new Error(validation.error);
      }
    }

    const contextString = serializeContext({
      collectionId: cleanCollectionId,
      slug: cleanSlug,
      name: cleanName,
      title: String(title || cleanName).trim(),
      shortLabel: String(shortLabel || cleanName).trim(),
      cardTitle: String(cardTitle || cleanName).trim(),
      eyebrow: String(eyebrow || "Dhavitara Curated Collection").trim(),
      subtitle: String(subtitle || "").trim(),
      description: String(description || "").trim(),
      ...(useUploadedCover
        ? {}
        : coverImageUrl
          ? { coverImageUrl: String(coverImageUrl).trim() }
          : {}),
      subcategories: subcatFields.primary,
      ...(subcatFields.overflow ? { subcategories2: subcatFields.overflow } : {}),
      fieldLabel: String(fieldLabel || (usesClothType ? "Cloth Type" : "Subcategory")).trim(),
      usesClothType: usesClothType ? "true" : "false",
      sortOrder: String(Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 10),
      ...(prevNamesFields.primary && prevNamesFields.primary !== "[]"
        ? { previousNames: prevNamesFields.primary }
        : {}),
      deleted: deleted ? "true" : "false",
      updatedAt,
    });

    if (!useUploadedCover && existingPublicId) {
      const timestamp = Math.floor(Date.now() / 1000);
      const paramsToSign = {
        context: contextString,
        public_id: existingPublicId,
        tags: CLOUDINARY_COLLECTION_TAG,
        timestamp,
        type: "upload",
      };
      const body = new URLSearchParams({
        public_id: existingPublicId,
        type: "upload",
        context: contextString,
        tags: CLOUDINARY_COLLECTION_TAG,
        timestamp: String(timestamp),
        api_key: apiKey,
        signature: signCloudinaryParams(paramsToSign, apiSecret),
      });

      const res = await fetchImpl(`${apiBase}/image/explicit`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error?.message || `Failed to update collection (${res.status}).`
        );
      }
      return mapResourceToCollection({
        ...data,
        context: {
          custom: {
            collectionId: cleanCollectionId,
            slug: cleanSlug,
            name: cleanName,
            title: String(title || cleanName).trim(),
            shortLabel: String(shortLabel || cleanName).trim(),
            cardTitle: String(cardTitle || cleanName).trim(),
            eyebrow: String(eyebrow || "Dhavitara Curated Collection").trim(),
            subtitle: String(subtitle || "").trim(),
            description: String(description || "").trim(),
            ...(coverImageUrl ? { coverImageUrl: String(coverImageUrl).trim() } : {}),
            subcategories: subcatFields.primary,
            ...(subcatFields.overflow ? { subcategories2: subcatFields.overflow } : {}),
            fieldLabel: String(fieldLabel || (usesClothType ? "Cloth Type" : "Subcategory")).trim(),
            usesClothType: usesClothType ? "true" : "false",
            sortOrder: String(Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 10),
            previousNames: prevNamesFields.primary,
            deleted: deleted ? "true" : "false",
            updatedAt,
          },
        },
      });
    }

    const newPublicId = `cld-col-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const assetFolder = "decor-collections";
    const uploadBuf = useUploadedCover ? replaceCoverBuffer : PLACEHOLDER_PNG_1X1;
    const uploadMime = useUploadedCover ? replaceCoverMimeType : "image/png";
    const uploadExt = useUploadedCover ? validation.extension : "png";

    const paramsToSign = {
      asset_folder: assetFolder,
      context: contextString,
      display_name: cleanName,
      public_id: newPublicId,
      tags: CLOUDINARY_COLLECTION_TAG,
      timestamp,
    };

    const formData = new FormData();
    formData.append("file", new Blob([uploadBuf], { type: uploadMime }), `${newPublicId}.${uploadExt}`);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("signature", signCloudinaryParams(paramsToSign, apiSecret));
    formData.append("public_id", newPublicId);
    formData.append("asset_folder", assetFolder);
    formData.append("display_name", cleanName);
    formData.append("tags", CLOUDINARY_COLLECTION_TAG);
    formData.append("context", contextString);

    const res = await fetchImpl(`${apiBase}/image/upload`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data?.error?.message || `Failed to save collection cover (${res.status}).`
      );
    }

    if (useUploadedCover && existingPublicId && existingPublicId !== newPublicId) {
      try {
        await deleteImage(existingPublicId);
      } catch {
        // Non-fatal cleanup if previous cover already removed
      }
    }

    return mapResourceToCollection({
      public_id: data.public_id,
      secure_url: data.secure_url,
      context: {
        custom: {
          collectionId: cleanCollectionId,
          slug: cleanSlug,
          name: cleanName,
          title: String(title || cleanName).trim(),
          shortLabel: String(shortLabel || cleanName).trim(),
          cardTitle: String(cardTitle || cleanName).trim(),
          eyebrow: String(eyebrow || "Dhavitara Curated Collection").trim(),
          subtitle: String(subtitle || "").trim(),
          description: String(description || "").trim(),
          ...(!useUploadedCover && coverImageUrl
            ? { coverImageUrl: String(coverImageUrl).trim() }
            : {}),
          subcategories: subcatFields.primary,
          ...(subcatFields.overflow ? { subcategories2: subcatFields.overflow } : {}),
          fieldLabel: String(fieldLabel || (usesClothType ? "Cloth Type" : "Subcategory")).trim(),
          usesClothType: usesClothType ? "true" : "false",
          sortOrder: String(Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 10),
          previousNames: prevNamesFields.primary,
          deleted: deleted ? "true" : "false",
          updatedAt,
        },
      },
    });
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
    listCollections,
    uploadImage,
    updateImage,
    saveCollection,
    deleteImage,
    deleteCollectionRecord: deleteImage,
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
