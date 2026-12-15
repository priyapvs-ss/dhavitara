import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { inferMainCollection, MAIN_COLLECTION_KEYS } from "@/data/gallery";
import {
  CLOUDINARY_CACHE_TAG,
  getCloudinaryConfigStatus,
  getCloudinaryStore,
  MAX_IMAGE_SIZE_BYTES,
  sanitizeProductId,
  validateImageBuffer,
} from "@/lib/cloudinary";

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

    const formData = await request.formData();
    const file = formData.get("file");
    const rawMainCollection = String(formData.get("mainCollection") || "").trim();
    const rawProductId = formData.get("productId");
    const rawPhotoIndex = formData.get("photoIndex");
    const name = String(formData.get("name") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const price = String(formData.get("price") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const tag = String(formData.get("tag") || "").trim();
    const featured = formData.get("featured") === "true";

    if (
      rawMainCollection &&
      rawMainCollection !== MAIN_COLLECTION_KEYS.THAMBULAM &&
      rawMainCollection !== MAIN_COLLECTION_KEYS.JEWELLERY
    ) {
      return NextResponse.json(
        { error: "Please select a valid main collection." },
        { status: 400 }
      );
    }

    if (!name) {
      return NextResponse.json(
        { error: "Design name is required." },
        { status: 400 }
      );
    }
    if (!category || category.toLowerCase() === "all") {
      return NextResponse.json(
        { error: "Please select or enter a valid subcategory." },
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

    const mainCollection = inferMainCollection(category, rawMainCollection);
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
      mainCollection,
      productId,
      photoIndex,
      name,
      category,
      price: price || null,
      description,
      tag: tag || "New Arrival",
      featured,
    });

    revalidateTag(CLOUDINARY_CACHE_TAG);
    revalidatePath("/");
    revalidatePath("/gallery");
    revalidatePath("/thambulam");
    revalidatePath("/jewellery");
    revalidatePath("/admin");

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to upload image." },
      { status: 500 }
    );
  }
}
