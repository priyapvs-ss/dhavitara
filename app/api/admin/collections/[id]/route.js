import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  resolveCollectionForItem,
  slugifyCollectionName,
} from "@/data/gallery";
import {
  getCloudinaryConfigStatus,
  getCloudinaryStore,
  MAX_IMAGE_SIZE_BYTES,
  validateImageBuffer,
} from "@/lib/cloudinary";
import { getMergedGalleryData } from "@/lib/gallery-service";
import { revalidateAllGalleryAndCollections } from "@/lib/revalidation";

export const dynamic = "force-dynamic";

function parseSubcategoriesInput(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((s) => String(s || "").trim()).filter(Boolean);
  }
  const str = String(raw).trim();
  if (!str) return [];
  try {
    const parsed = JSON.parse(str);
    if (Array.isArray(parsed)) {
      return parsed.map((s) => String(s || "").trim()).filter(Boolean);
    }
  } catch {
    return str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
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

    const { id } = await context.params;
    const store = getCloudinaryStore();
    const [{ collections }, rawCollections] = await Promise.all([
      getMergedGalleryData({ bypassCache: true }),
      store.listCollections({ bypassCache: true }),
    ]);

    const target = collections.find(
      (c) => c.collectionId === id || c.slug === id
    );
    if (!target) {
      return NextResponse.json(
        { error: "Collection not found." },
        { status: 404 }
      );
    }

    const rawExisting = rawCollections.find(
      (r) => r.collectionId === target.collectionId
    );

    const contentType = request.headers.get("content-type") || "";
    let name = target.name;
    let subtitle = target.subtitle || "";
    let description = target.description || "";
    let fieldLabel = target.fieldLabel || "Subcategory";
    let usesClothType = Boolean(target.usesClothType);
    let subcategories = target.subcategories || [];
    let coverBuffer = null;
    let coverMimeType = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      name = String(formData.get("name") || "").trim();
      subtitle = String(formData.get("subtitle") || "").trim();
      description = String(formData.get("description") || "").trim();
      const rawFieldLabel = String(
        formData.get("fieldLabel") || target.fieldLabel || "Subcategory"
      ).trim();
      usesClothType =
        formData.get("usesClothType") === "true" ||
        rawFieldLabel.toLowerCase() === "cloth type";
      fieldLabel = usesClothType ? "Cloth Type" : "Subcategory";
      subcategories = parseSubcategoriesInput(formData.get("subcategories"));

      const coverFile = formData.get("coverImage");
      if (coverFile && typeof coverFile !== "string" && coverFile.size > 0) {
        if (coverFile.size > MAX_IMAGE_SIZE_BYTES) {
          return NextResponse.json(
            { error: "Cover image exceeds the 4 MB maximum file size limit." },
            { status: 400 }
          );
        }
        coverBuffer = Buffer.from(await coverFile.arrayBuffer());
        coverMimeType = coverFile.type;
        const validation = validateImageBuffer(coverBuffer, coverMimeType);
        if (!validation.valid) {
          return NextResponse.json({ error: validation.error }, { status: 400 });
        }
      }
    } else {
      const body = await request.json().catch(() => ({}));
      if (body.name !== undefined) name = String(body.name || "").trim();
      if (body.subtitle !== undefined) subtitle = String(body.subtitle || "").trim();
      if (body.description !== undefined) description = String(body.description || "").trim();
      if (body.usesClothType !== undefined || body.fieldLabel !== undefined) {
        const rawFieldLabel = String(
          body.fieldLabel || (body.usesClothType ? "Cloth Type" : "Subcategory")
        ).trim();
        usesClothType =
          Boolean(body.usesClothType) ||
          rawFieldLabel.toLowerCase() === "cloth type";
        fieldLabel = usesClothType ? "Cloth Type" : "Subcategory";
      }
      if (body.subcategories !== undefined) {
        subcategories = parseSubcategoriesInput(body.subcategories);
      }
    }

    if (!name) {
      return NextResponse.json(
        { error: "Collection name is required." },
        { status: 400 }
      );
    }
    if (!description) {
      return NextResponse.json(
        { error: "Collection description is required." },
        { status: 400 }
      );
    }
    if (!coverBuffer && !target.coverImage) {
      return NextResponse.json(
        {
          error:
            "Please upload a collection cover image before saving the collection.",
        },
        { status: 400 }
      );
    }

    const nextSlug = target.isDefault
      ? target.slug
      : slugifyCollectionName(name);

    const conflict = collections.find(
      (c) =>
        c.collectionId !== target.collectionId &&
        (c.name.toLowerCase() === name.toLowerCase() ||
          c.slug.toLowerCase() === nextSlug.toLowerCase())
    );
    if (conflict) {
      return NextResponse.json(
        { error: `Another collection named "${conflict.name}" already exists.` },
        { status: 409 }
      );
    }

    const previousNames = [
      ...new Set([
        ...(target.previousNames || []),
        ...(target.legacyNames || []),
        ...(target.name !== name ? [target.name] : []),
      ]),
    ].filter((n) => n && n.toLowerCase() !== name.toLowerCase());

    const preserveCoverUrl = coverBuffer
      ? ""
      : rawExisting?.coverPublicId
        ? ""
        : target.coverImage;

    const updated = await store.saveCollection({
      existingPublicId: rawExisting?.publicId || null,
      replaceCoverBuffer: coverBuffer,
      replaceCoverMimeType: coverMimeType,
      coverImageUrl: preserveCoverUrl,
      collectionId: target.collectionId,
      slug: nextSlug,
      name,
      title: name,
      shortLabel: name,
      cardTitle: name,
      eyebrow: target.eyebrow || "Dhavitara Curated Collection",
      subtitle: subtitle || target.subtitle || "",
      description,
      subcategories,
      fieldLabel,
      usesClothType,
      sortOrder: target.sortOrder ?? 10,
      previousNames,
      deleted: false,
    });

    // When renamed, keep Cloudinary product metadata synced best-effort
    if (target.name !== name) {
      try {
        const rawPhotos = await store.listImages({ bypassCache: true });
        const matchingPhotos = rawPhotos.filter((photo) => {
          const matched = resolveCollectionForItem(photo, collections);
          return matched?.collectionId === target.collectionId;
        });

        for (const photo of matchingPhotos) {
          await store.updateImage(photo.publicId, {
            productId: photo.productId,
            photoIndex: photo.photoIndex,
            collectionId: target.collectionId,
            mainCollection: name,
            name: photo.name,
            category: photo.category,
            clothType: photo.clothType || "",
            price: photo.price,
            description: photo.description,
            tag: photo.tag,
            featured: photo.featured,
            archived: photo.archived,
            uploadedAt: photo.uploadedAt,
          });
        }
      } catch {
        // Products remain linked immediately via collectionId & previousNames even if batch sync partially fails
      }
    }

    revalidateAllGalleryAndCollections([target.slug, nextSlug]);
    return NextResponse.json({ collection: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to update collection." },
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
    const body = await request.json().catch(() => ({}));
    const mode = String(
      body?.mode || request.nextUrl?.searchParams?.get("mode") || ""
    )
      .trim()
      .toLowerCase();
    const targetCollectionId = String(
      body?.targetCollectionId ||
        request.nextUrl?.searchParams?.get("targetCollectionId") ||
        ""
    ).trim();

    const store = getCloudinaryStore();
    const [{ collections }, rawCollections, rawPhotos] = await Promise.all([
      getMergedGalleryData({ bypassCache: true }),
      store.listCollections({ bypassCache: true }),
      store.listImages({ bypassCache: true }),
    ]);

    const target = collections.find(
      (c) => c.collectionId === id || c.slug === id
    );
    if (!target) {
      return NextResponse.json(
        { error: "Collection not found." },
        { status: 404 }
      );
    }

    const matchingPhotos = rawPhotos.filter((photo) => {
      if (photo.archived) return false;
      const matched = resolveCollectionForItem(photo, collections);
      return matched?.collectionId === target.collectionId;
    });

    let destinationCollection = null;
    if (matchingPhotos.length > 0) {
      if (mode !== "reassign" && mode !== "archive") {
        return NextResponse.json(
          {
            error:
              "Please choose whether to reassign or archive this collection's existing products before deleting.",
          },
          { status: 400 }
        );
      }

      if (mode === "reassign") {
        destinationCollection = collections.find(
          (c) =>
            c.collectionId === targetCollectionId &&
            c.collectionId !== target.collectionId
        );
        if (!destinationCollection) {
          return NextResponse.json(
            {
              error:
                "Please select a valid destination collection to reassign products to.",
            },
            { status: 400 }
          );
        }
      }

      for (const photo of matchingPhotos) {
        if (mode === "reassign" && destinationCollection) {
          await store.updateImage(photo.publicId, {
            productId: photo.productId,
            photoIndex: photo.photoIndex,
            collectionId: destinationCollection.collectionId,
            mainCollection: destinationCollection.name,
            name: photo.name,
            category: photo.category,
            clothType: photo.clothType || "",
            price: photo.price,
            description: photo.description,
            tag: photo.tag,
            featured: photo.featured,
            archived: false,
            uploadedAt: photo.uploadedAt,
          });
        } else {
          await store.updateImage(photo.publicId, {
            productId: photo.productId,
            photoIndex: photo.photoIndex,
            collectionId: target.collectionId,
            mainCollection: target.name,
            name: photo.name,
            category: photo.category,
            clothType: photo.clothType || "",
            price: photo.price,
            description: photo.description,
            tag: photo.tag,
            featured: false,
            archived: true,
            uploadedAt: photo.uploadedAt,
          });
        }
      }
    }

    const rawExisting = rawCollections.find(
      (r) => r.collectionId === target.collectionId
    );

    if (target.isDefault) {
      await store.saveCollection({
        existingPublicId: rawExisting?.publicId || null,
        collectionId: target.collectionId,
        slug: target.slug,
        name: target.name,
        title: target.title,
        shortLabel: target.shortLabel,
        cardTitle: target.cardTitle,
        eyebrow: target.eyebrow,
        subtitle: target.subtitle,
        description: target.description,
        coverImageUrl: target.coverImage,
        subcategories: target.subcategories,
        fieldLabel: target.fieldLabel,
        usesClothType: target.usesClothType,
        sortOrder: target.sortOrder,
        previousNames: target.previousNames || [],
        deleted: true,
      });
    } else if (rawExisting?.publicId) {
      await store.deleteCollectionRecord(rawExisting.publicId);
    }

    revalidateAllGalleryAndCollections([target.slug]);
    return NextResponse.json({
      deletedCollectionId: target.collectionId,
      mode: matchingPhotos.length > 0 ? mode : "empty",
      affectedPhotoCount: matchingPhotos.length,
      reassignedTo: destinationCollection?.name || null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete collection." },
      { status: 500 }
    );
  }
}
