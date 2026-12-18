import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { resolveCollectionForItem } from "@/data/gallery";
import {
  getCloudinaryConfigStatus,
  getCloudinaryStore,
  sanitizeProductId,
} from "@/lib/cloudinary";
import { getMergedCollections } from "@/lib/gallery-service";
import { revalidateAllGalleryAndCollections } from "@/lib/revalidation";

export const dynamic = "force-dynamic";

function resolveTargetIds(routeId, candidateIds) {
  const rawList =
    Array.isArray(candidateIds) && candidateIds.length > 0
      ? candidateIds
      : [routeId];
  const unique = [...new Set(rawList.map((v) => String(v || "").trim()).filter(Boolean))];
  if (unique.length === 0 || unique.some((v) => !v.startsWith("cld-"))) {
    return null;
  }
  return unique;
}

export async function PATCH(request, context) {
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

    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const rawCollectionId = String(body.collectionId || "").trim();
    const rawMainCollection = String(body.mainCollection || "").trim();
    const name = String(body.name || "").trim();
    const rawCategory = String(body.category || "").trim();
    const clothType = String(body.clothType || "").trim();
    const price = body.price ? String(body.price).trim() : "";
    const description = String(body.description || "").trim();
    const tag = String(body.tag || "").trim();
    const featured = Boolean(body.featured);
    const archived = Boolean(body.archived);
    const uploadedAt = body.uploadedAt ? String(body.uploadedAt).trim() : null;
    const productId = sanitizeProductId(body.productId) || sanitizeProductId(id);

    const photoEntries =
      Array.isArray(body.photos) && body.photos.length > 0
        ? body.photos
        : null;
    const targetIds = resolveTargetIds(
      id,
      photoEntries ? photoEntries.map((p) => p.publicId) : body.publicIds
    );

    if (!targetIds) {
      return NextResponse.json(
        { error: "Invalid or non-editable image ID." },
        { status: 400 }
      );
    }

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

    const store = getCloudinaryStore();

    const updatedItems = [];
    for (let idx = 0; idx < targetIds.length; idx++) {
      const targetPublicId = targetIds[idx];
      const photoMeta = photoEntries?.find(
        (p) => p.publicId === targetPublicId
      );
      const photoIndex =
        photoMeta && Number.isFinite(Number(photoMeta.photoIndex))
          ? Number(photoMeta.photoIndex)
          : idx;

      const updated = await store.updateImage(targetPublicId, {
        productId,
        photoIndex,
        collectionId: targetCollection.collectionId,
        mainCollection: targetCollection.name,
        name,
        category,
        clothType: usesClothType ? clothType || category : "",
        price,
        description,
        tag,
        featured,
        archived,
        uploadedAt: photoMeta?.uploadedAt || uploadedAt,
      });

      if (updated) {
        updatedItems.push(updated);
      }
    }

    if (updatedItems.length === 0) {
      return NextResponse.json(
        { error: "Image not found in Cloudinary." },
        { status: 404 }
      );
    }

    revalidateAllGalleryAndCollections(collections.map((c) => c.slug));
    return NextResponse.json({
      item: updatedItems[0],
      items: updatedItems,
      productId,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to update image details." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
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

    const { id } = await context.params;
    const queryIds = request.nextUrl?.searchParams?.get("publicIds");
    const parsedQueryIds = queryIds
      ? queryIds
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : null;
    const body = await request.json().catch(() => null);
    const targetIds = resolveTargetIds(
      id,
      parsedQueryIds || body?.publicIds
    );

    if (!targetIds) {
      return NextResponse.json(
        { error: "Invalid or non-deletable image ID." },
        { status: 400 }
      );
    }

    const store = getCloudinaryStore();
    const deletedIds = [];

    for (const targetId of targetIds) {
      const deleted = await store.deleteImage(targetId);
      if (deleted) {
        deletedIds.push(targetId);
      }
    }

    if (deletedIds.length === 0) {
      return NextResponse.json(
        { error: "Image not found in Cloudinary." },
        { status: 404 }
      );
    }

    const collections = await getMergedCollections({ bypassCache: true });
    revalidateAllGalleryAndCollections(collections.map((c) => c.slug));
    return NextResponse.json({ deletedId: id, deletedIds });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete image." },
      { status: 500 }
    );
  }
}
