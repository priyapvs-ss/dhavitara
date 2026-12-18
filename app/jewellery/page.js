import { notFound } from "next/navigation";
import CollectionCatalogueView from "@/components/CollectionCatalogueView";
import { siteConfig } from "@/config/site";
import { DEFAULT_COLLECTION_IDS } from "@/data/gallery";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { collections } = await getMergedGalleryData();
  const col = collections.find(
    (c) => c.collectionId === DEFAULT_COLLECTION_IDS.JEWELLERY || c.slug === "jewellery"
  );
  if (!col) return { title: "Collection Not Found" };
  return {
    title: col.title || col.name,
    description: col.description || siteConfig.description,
  };
}

export default async function JewelleryPage() {
  const { collections, items, categories, categoriesByCollection } =
    await getMergedGalleryData();

  const col = collections.find(
    (c) => c.collectionId === DEFAULT_COLLECTION_IDS.JEWELLERY || c.slug === "jewellery"
  );
  if (!col) notFound();

  return (
    <CollectionCatalogueView
      eyebrow={col.eyebrow || "Heirloom Craftsmanship"}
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
