import HeroSection from "@/components/HeroSection";
import FeaturedDesigns from "@/components/FeaturedDesigns";
import CollectionsShowcase from "@/components/CollectionsShowcase";
import WhyChooseUs from "@/components/WhyChooseUs";
import WhatsAppCTA from "@/components/WhatsAppCTA";
import { siteConfig } from "@/config/site";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `${siteConfig.brandTitle} | Thambulam & Antique Jewellery`,
  description: siteConfig.description,
};

export default async function HomePage() {
  const { items, categoriesByCollection } = await getMergedGalleryData();

  return (
    <>
      <HeroSection items={items} />
      <FeaturedDesigns items={items} />
      <CollectionsShowcase
        items={items}
        categoriesByCollection={categoriesByCollection}
      />
      <WhyChooseUs />
      <WhatsAppCTA />
    </>
  );
}
