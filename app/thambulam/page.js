import { notFound } from "next/navigation";
import CollectionCatalogueView from "@/components/CollectionCatalogueView";
import { siteConfig } from "@/config/site";
import { DEFAULT_COLLECTION_IDS } from "@/data/gallery";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { collections } = await getMergedGalleryData();
  const col = collections.find(
    (c) => c.collectionId === DEFAULT_COLLECTION_IDS.THAMBULAM || c.slug === "thambulam"
  );
  if (!col) return { title: "Collection Not Found" };
  return {
    title: col.title || col.name,
    description: col.description || siteConfig.description,
  };
}

export default async function ThambulamPage() {
  const { collections, items, categories, categoriesByCollection } =
    await getMergedGalleryData();

  const col = collections.find(
    (c) => c.collectionId === DEFAULT_COLLECTION_IDS.THAMBULAM || c.slug === "thambulam"
  );
  if (!col) notFound();

  return (
    <CollectionCatalogueView
      eyebrow={col.eyebrow || "Karnataka Ceremonial Artistry"}
      title={col.title || col.name}
      description={col.description}
      collections={collections}
      items={items}
      categories={categories}
      categoriesByCollection={categoriesByCollection}
      lockedCollection={col.name}
    />
  );
}
