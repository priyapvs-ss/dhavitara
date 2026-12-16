import HeroSection from "@/components/HeroSection";
import FeaturedDesigns from "@/components/FeaturedDesigns";
import CollectionsShowcase from "@/components/CollectionsShowcase";
import WhatsAppCTA from "@/components/WhatsAppCTA";
import { siteConfig } from "@/config/site";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `${siteConfig.brandTitle} | Thambulam, Antique Jewellery, Sarees & Kurta Sets`,
  description: siteConfig.description,
};

export default async function HomePage() {
  const { items } = await getMergedGalleryData();

  return (
    <>
      <HeroSection items={items} />
      <CollectionsShowcase items={items} />
      {items.length > 0 && <FeaturedDesigns items={items} />}
      <WhatsAppCTA />
    </>
  );
}
