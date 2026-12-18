import { NextResponse } from "next/server";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const includeArchived =
      request.nextUrl?.searchParams?.get("includeArchived") === "true";
    const data = await getMergedGalleryData({ bypassCache: includeArchived });

    return NextResponse.json(
      {
        collections: data.collections,
        items: data.items,
        ...(includeArchived ? { archivedItems: data.archivedItems } : {}),
        categories: data.categories,
        categoriesByCollection: data.categoriesByCollection,
        adminCategoriesByCollection: data.adminCategoriesByCollection,
        cloudConfigured: data.cloudConfigured,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to load gallery items." },
      { status: 500 }
    );
  }
}
