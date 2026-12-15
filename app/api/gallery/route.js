import { NextResponse } from "next/server";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getMergedGalleryData();
    return NextResponse.json(
      {
        items: data.items,
        categories: data.categories,
        categoriesByCollection: data.categoriesByCollection,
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
