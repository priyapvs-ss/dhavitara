import CollectionCatalogueView from "@/components/CollectionCatalogueView";
import { siteConfig } from "@/config/site";
import { MAIN_COLLECTION_KEYS } from "@/data/gallery";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Antique & Traditional Jewellery Collections",
  description: `Explore antique gold, temple jewellery, Kemp stone chokers, Lakshmi harams, Nakshi bangles, jhumkas, and Karnataka bridal jewellery sets by ${siteConfig.brandTitle}.`,
};

export default async function JewelleryPage() {
  const { items, categories, categoriesByCollection } =
    await getMergedGalleryData();

  return (
    <CollectionCatalogueView
      eyebrow="Heirloom Craftsmanship"
      title="Antique & Traditional Jewellery Collections"
      description="Discover close-up curated Antique Gold, Temple, Kemp Stone, and Lakshmi Jewellery — from regal Kasu Harams and Nakshi bangles to jhumkas, Netti Chutti head ornaments, and complete Karnataka bridal ensembles."
      notice="Initial pieces marked 'Sample Display' illustrate curated styles; newly uploaded jewellery from Admin appears live here."
      items={items}
      categories={categories}
      categoriesByCollection={categoriesByCollection}
      lockedCollection={MAIN_COLLECTION_KEYS.JEWELLERY}
    />
  );
}
