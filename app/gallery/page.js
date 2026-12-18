import CollectionCatalogueView from "@/components/CollectionCatalogueView";
import { siteConfig } from "@/config/site";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Complete Collections Gallery",
  description: `Browse all curated handcrafted collections by ${siteConfig.brandTitle}.`,
};

export default async function GalleryPage() {
  const { collections, items, categories, categoriesByCollection } =
    await getMergedGalleryData();

  return (
    <CollectionCatalogueView
      eyebrow="Complete Catalogue"
      title="Dhavitara Collections Gallery"
      description="Browse our curated handcrafted collections. Click any piece to inspect close-up details or enquire directly on WhatsApp."
      collections={collections}
      items={items}
      categories={categories}
      categoriesByCollection={categoriesByCollection}
    />
  );
}
