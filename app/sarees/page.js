import CollectionCatalogueView from "@/components/CollectionCatalogueView";
import { siteConfig } from "@/config/site";
import { MAIN_COLLECTION_KEYS } from "@/data/gallery";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Traditional & Bridal Sarees",
  description: `Explore Mysore Silk, Ilkal & Kasuti weaves, and Bridal Silk Sarees curated by ${siteConfig.brandTitle}.`,
};

export default async function SareesPage() {
  const { items, categories, categoriesByCollection } =
    await getMergedGalleryData();

  return (
    <CollectionCatalogueView
      eyebrow="Karnataka Handloom & Silk"
      title="Traditional & Bridal Sarees"
      description="Explore curated Mysore Silk, Ilkal & Kasuti weaves, and bridal silk sarees crafted with rich zari borders for weddings and auspicious celebrations."
      items={items}
      categories={categories}
      categoriesByCollection={categoriesByCollection}
      lockedCollection={MAIN_COLLECTION_KEYS.SAREES}
    />
  );
}
