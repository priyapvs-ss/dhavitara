import HeroSection from "@/components/HeroSection";
import FeaturedDesigns from "@/components/FeaturedDesigns";
import CollectionsShowcase from "@/components/CollectionsShowcase";
import WhatsAppCTA from "@/components/WhatsAppCTA";
import { siteConfig } from "@/config/site";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `${siteConfig.brandTitle} | Handcrafted Traditional Collections`,
  description: siteConfig.description,
};

export default async function HomePage() {
  const { collections, items } = await getMergedGalleryData();

  return (
    <>
      <HeroSection items={items} />
      <CollectionsShowcase collections={collections} items={items} />
      {items.length > 0 && (
        <FeaturedDesigns collections={collections} items={items} />
      )}
      <WhatsAppCTA />
    </>
  );
}
