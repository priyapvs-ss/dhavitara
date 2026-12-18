import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { slugifyCollectionName } from "@/data/gallery";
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

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in as admin." },
        { status: 401 }
      );
    }

    const data = await getMergedGalleryData({ bypassCache: true });
    return NextResponse.json(
      {
        collections: data.collections,
        cloudConfigured: data.cloudConfigured,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to load collections." },
      { status: 500 }
    );
  }
}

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
    const name = String(formData.get("name") || "").trim();
    const subtitle = String(formData.get("subtitle") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const fieldLabelRaw = String(formData.get("fieldLabel") || "Subcategory").trim();
    const usesClothType =
      formData.get("usesClothType") === "true" ||
      fieldLabelRaw.toLowerCase() === "cloth type";
    const fieldLabel = usesClothType ? "Cloth Type" : "Subcategory";
    const subcategories = parseSubcategoriesInput(formData.get("subcategories"));
    const coverFile = formData.get("coverImage");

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

    if (!coverFile || typeof coverFile === "string" || coverFile.size === 0) {
      return NextResponse.json(
        {
          error:
            "Please upload a collection cover image before creating the collection.",
        },
        { status: 400 }
      );
    }

    if (coverFile.size > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Cover image exceeds the 4 MB maximum file size limit." },
        { status: 400 }
      );
    }
    const coverBuffer = Buffer.from(await coverFile.arrayBuffer());
    const coverMimeType = coverFile.type;
    const validation = validateImageBuffer(coverBuffer, coverMimeType);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { collections } = await getMergedGalleryData({ bypassCache: true });
    const slug = slugifyCollectionName(name);
    const duplicate = collections.find(
      (c) =>
        c.name.toLowerCase() === name.toLowerCase() ||
        c.slug.toLowerCase() === slug.toLowerCase()
    );
    if (duplicate) {
      return NextResponse.json(
        { error: `A collection named "${duplicate.name}" already exists.` },
        { status: 409 }
      );
    }

    const maxOrder = collections.reduce(
      (max, c) => (Number.isFinite(Number(c.sortOrder)) ? Math.max(max, Number(c.sortOrder)) : max),
      -1
    );
    const collectionId = `col-${slug.slice(0, 24)}-${crypto.randomBytes(3).toString("hex")}`;

    const store = getCloudinaryStore();
    const created = await store.saveCollection({
      replaceCoverBuffer: coverBuffer,
      replaceCoverMimeType: coverMimeType,
      coverImageUrl: "",
      collectionId,
      slug,
      name,
      title: name,
      shortLabel: name,
      cardTitle: name,
      eyebrow: "Dhavitara Curated Collection",
      subtitle: subtitle || `${name} Heritage Designs`,
      description,
      subcategories,
      fieldLabel,
      usesClothType,
      sortOrder: maxOrder + 1,
      previousNames: [],
      deleted: false,
    });

    revalidateAllGalleryAndCollections([created.slug]);
    return NextResponse.json({ collection: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to create collection." },
      { status: 500 }
    );
  }
}
