import { Suspense } from "react";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { getMergedCollections } from "@/lib/gallery-service";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import NavigationLoader from "@/components/NavigationLoader";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata = {
  title: {
    default: `${siteConfig.businessName} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.businessName}`,
  },
  description: siteConfig.description,
  keywords: [
    "Karnataka Wedding Tambula",
    "Thambulam Decor",
    "Bagina Trays",
    "Mysore Silk Thambulam",
    "Wedding Return Gifts Bengaluru",
    "Seemantha & Nischitartha",
    "Dhavitara Beauty of Tradition",
  ],
  openGraph: {
    title: `${siteConfig.businessName} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    type: "website",
    locale: "en_IN",
  },
};

export default async function RootLayout({ children }) {
  const collections = await getMergedCollections();

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} scroll-smooth`}
    >
      <body className="relative min-h-screen bg-ivory text-ink selection:bg-blush-200 selection:text-maroon-900">
        {/* Global Traditional Thambulam Watercolor Backdrpop */}
        <div
          className="fixed inset-0 h-[100dvh] w-full z-0 pointer-events-none overflow-hidden bg-ivory transform-gpu"
          aria-hidden="true"
        >
          {/* Desktop / Landscape Backdrop (preserved unchanged) */}
          <div className="hidden lg:block absolute inset-0">
            <Image
              src="/images/backgrounds/Elegant Indian Wedding Floral Frame.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,253,249,0.55)_0%,rgba(255,253,249,0.18)_65%,rgba(255,253,249,0.05)_100%)]" />
          </div>

          {/* Mobile & Portrait Tablet Backdrop (Elegant Indian Festive Ceremony Backdrop) */}
          <div className="block lg:hidden absolute inset-0 bg-[#fdf6e4]">
            <Image
              src="/images/backgrounds/Pastel Indian Wedding Temple Invitation.png"
              alt=""
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-fill object-top md:object-cover md:object-center"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,253,249,0.28)_0%,rgba(255,253,249,0.08)_65%,transparent_100%)]" />
          </div>
        </div>

        <div className="relative z-10 min-h-screen flex flex-col">
          <Navbar collections={collections} />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <FloatingWhatsApp />
        <Suspense fallback={null}>
          <NavigationLoader />
        </Suspense>
      </body>
    </html>
  );
}
