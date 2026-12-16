import CollectionCatalogueView from "@/components/CollectionCatalogueView";
import { siteConfig } from "@/config/site";
import { MAIN_COLLECTION_KEYS } from "@/data/gallery";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Festive & Ethnic Kurta Sets",
  description: `Explore festive silk, brocade, and Anarkali Kurta Sets curated by ${siteConfig.brandTitle}.`,
};

export default async function KurtaSetsPage() {
  const { items, categories, categoriesByCollection } =
    await getMergedGalleryData();

  return (
    <CollectionCatalogueView
      eyebrow="Celebratory Ethnic Wear"
      title="Festive & Ethnic Kurta Sets"
      description="Discover silk, brocade, and embroidered Kurta Sets designed for engagements, Haldi, Mehendi, pujas, and traditional family festivities."
      items={items}
      categories={categories}
      categoriesByCollection={categoriesByCollection}
      lockedCollection={MAIN_COLLECTION_KEYS.KURTA_SETS}
    />
  );
}
