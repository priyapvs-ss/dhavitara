import CollectionCatalogueView from "@/components/CollectionCatalogueView";
import { siteConfig } from "@/config/site";
import { MAIN_COLLECTION_KEYS } from "@/data/gallery";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Thambulam & Traditional Wedding Collections",
  description: `Explore handcrafted Karnataka Wedding Thambulam plates, Bagina arrangements, return gifts, and ceremonial gift trays by ${siteConfig.brandTitle}.`,
};

export default async function ThambulamPage() {
  const { items, categories, categoriesByCollection } =
    await getMergedGalleryData();

  return (
    <CollectionCatalogueView
      eyebrow="Karnataka Ceremonial Artistry"
      title="Thambulam & Traditional Wedding Collections"
      description="Explore handcrafted Karnataka Wedding Thambulam plates, Tambula & Bagina arrangements, traditional gift trays, and auspicious return gifts styled with Mysore Silk, fresh Mysore Mallige, and antique brass."
      items={items}
      categories={categories}
      categoriesByCollection={categoriesByCollection}
      lockedCollection={MAIN_COLLECTION_KEYS.THAMBULAM}
    />
  );
}
