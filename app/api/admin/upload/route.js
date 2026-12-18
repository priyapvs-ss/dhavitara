import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { resolveCollectionForItem } from "@/data/gallery";
import {
  getCloudinaryConfigStatus,
  getCloudinaryStore,
  MAX_IMAGE_SIZE_BYTES,
  sanitizeProductId,
  validateImageBuffer,
} from "@/lib/cloudinary";
import { getMergedCollections } from "@/lib/gallery-service";
import { revalidateAllGalleryAndCollections } from "@/lib/revalidation";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in as admin." },
        { status: 401 }
      );
    }

    const cloudStatus = getCloudinaryConfigStatus();
    if (!cloudStatus.configured) {
      return NextResponse.json(
        {
          error: `Cloudinary is not configured. Missing: ${cloudStatus.missing.join(", ")}`,
        },
        { status: 500 }
      );
    }

    const collections = await getMergedCollections({ bypassCache: true });

    const formData = await request.formData();
    const file = formData.get("file");
    const rawCollectionId = String(formData.get("collectionId") || "").trim();
    const rawMainCollection = String(formData.get("mainCollection") || "").trim();
    const rawProductId = formData.get("productId");
    const rawPhotoIndex = formData.get("photoIndex");
    const name = String(formData.get("name") || "").trim();
    const rawCategory = String(formData.get("category") || "").trim();
    const clothType = String(formData.get("clothType") || "").trim();
    const price = String(formData.get("price") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const tag = String(formData.get("tag") || "").trim();
    const featured = formData.get("featured") === "true";

    const targetCollection = resolveCollectionForItem(
      { collectionId: rawCollectionId, mainCollection: rawMainCollection, category: rawCategory },
      collections
    );

    if (!targetCollection || (!rawCollectionId && !rawMainCollection)) {
      return NextResponse.json(
        { error: "Please select a valid active collection." },
        { status: 400 }
      );
    }

    if (!name) {
      return NextResponse.json(
        { error: "Product / Design name is required." },
        { status: 400 }
      );
    }

    const usesClothType = Boolean(targetCollection.usesClothType);
    const category = usesClothType ? clothType || rawCategory : rawCategory;

    if (usesClothType && !clothType && !rawCategory) {
      return NextResponse.json(
        { error: `${targetCollection.fieldLabel || "Cloth type"} is required for ${targetCollection.name}.` },
        { status: 400 }
      );
    }
    if (!category || category.toLowerCase() === "all") {
      return NextResponse.json(
        { error: `${targetCollection.fieldLabel || "Subcategory"} is required.` },
        { status: 400 }
      );
    }
    if (!price) {
      return NextResponse.json(
        { error: "Price is required." },
        { status: 400 }
      );
    }
    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "Please select an image file to upload." },
        { status: 400 }
      );
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds the 4 MB maximum file size limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const validation = validateImageBuffer(buffer, file.type);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const productId = sanitizeProductId(rawProductId);
    const parsedIndex = Number(rawPhotoIndex);
    const photoIndex =
      rawPhotoIndex !== null &&
      rawPhotoIndex !== "" &&
      Number.isFinite(parsedIndex) &&
      parsedIndex >= 0
        ? Math.floor(parsedIndex)
        : 0;

    const store = getCloudinaryStore();
    const created = await store.uploadImage({
      buffer,
      mimeType: file.type,
      collectionId: targetCollection.collectionId,
      mainCollection: targetCollection.name,
      productId,
      photoIndex,
      name,
      category,
      clothType: usesClothType ? clothType || category : "",
      price,
      description,
      tag,
      featured,
      archived: false,
    });

    revalidateAllGalleryAndCollections([targetCollection.slug]);
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to upload image." },
      { status: 500 }
    );
  }
}
