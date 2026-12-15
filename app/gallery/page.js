import CollectionCatalogueView from "@/components/CollectionCatalogueView";
import { siteConfig } from "@/config/site";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Thambulam & Antique Jewellery Gallery",
  description: `Browse handcrafted Karnataka Thambulam trays, Bagina sets, and Antique, Temple, Kemp & Lakshmi Jewellery collections by ${siteConfig.brandTitle}.`,
};

export default async function GalleryPage() {
  const { items, categories, categoriesByCollection } =
    await getMergedGalleryData();

  return (
    <CollectionCatalogueView
      eyebrow="Complete Catalogue"
      title="Thambulam & Antique Jewellery Gallery"
      description="Browse our curated Karnataka Thambulam platters, Bagina arrangements, and Antique & Temple Jewellery collections. Click any piece to inspect close-up details or enquire directly on WhatsApp."
      items={items}
      categories={categories}
      categoriesByCollection={categoriesByCollection}
    />
  );
}
