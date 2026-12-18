import { notFound } from "next/navigation";
import CollectionCatalogueView from "@/components/CollectionCatalogueView";
import { siteConfig } from "@/config/site";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const decoded = decodeURIComponent(String(slug || ""));
  const { collections } = await getMergedGalleryData();
  const collection = collections.find(
    (c) => c.slug === decoded || c.collectionId === decoded
  );

  if (!collection) {
    return {
      title: "Collection Not Found",
    };
  }

  return {
    title: collection.title || collection.name,
    description:
      collection.description ||
      `Explore ${collection.name} designs curated by ${siteConfig.brandTitle}.`,
  };
}

export default async function DynamicCollectionPage({ params }) {
  const { slug } = await params;
  const decoded = decodeURIComponent(String(slug || ""));
  const { collections, items, categories, categoriesByCollection } =
    await getMergedGalleryData();

  const collection = collections.find(
    (c) => c.slug === decoded || c.collectionId === decoded
  );

  if (!collection) {
    notFound();
  }

  return (
    <CollectionCatalogueView
      eyebrow={collection.eyebrow || collection.subtitle || "Dhavitara Curated Collection"}
      title={collection.title || collection.name}
      description={collection.description}
      collections={collections}
      items={items}
      categories={categories}
      categoriesByCollection={categoriesByCollection}
      lockedCollection={collection.name}
    />
  );
}
