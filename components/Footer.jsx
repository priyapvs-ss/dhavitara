import Link from "next/link";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { siteConfig, getWhatsAppUrl } from "@/config/site";
import { THAMBULAM_CATEGORIES, JEWELLERY_CATEGORIES } from "@/data/gallery";

export default function Footer() {
  const thambulamLinks = THAMBULAM_CATEGORIES.slice(0, 4);
  const jewelleryLinks = JEWELLERY_CATEGORIES.slice(0, 4);

  return (
    <footer
      id="footer-contact"
      className="bg-maroon-950 text-cream/90 border-t border-gold-500/30 relative overflow-hidden"
    >
      {/* Subtle decorative gold top hairline */}
      <div className="gold-divider opacity-70" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-5">
            <BrandLogo variant="light" showTagline />
            <p className="text-sm leading-relaxed text-cream/75 max-w-xs">
              Celebrating Karnataka heritage with handcrafted Thambulam &amp;
              Bagina decorations alongside curated Temple, Kemp, and Antique
              Gold Jewellery collections.
            </p>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gold-500 hover:bg-gold-600 text-maroon-950 text-sm font-semibold transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Enquiry</span>
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-gold-300 tracking-wide mb-4">
              Explore Dhavitara
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-cream/75 hover:text-gold-300 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/thambulam"
                  className="text-cream/75 hover:text-gold-300 transition-colors"
                >
                  Thambulam Collections
                </Link>
              </li>
              <li>
                <Link
                  href="/jewellery"
                  className="text-cream/75 hover:text-gold-300 transition-colors"
                >
                  Antique Jewellery
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="text-cream/75 hover:text-gold-300 transition-colors"
                >
                  Full Catalogue
                </Link>
              </li>
              <li>
                <Link
                  href="/#about-us"
                  className="text-cream/75 hover:text-gold-300 transition-colors"
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Featured Categories */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-gold-300 tracking-wide mb-4">
              Signature Categories
            </h3>
            <div className="space-y-4">
              <ul className="space-y-2 text-sm">
                {thambulamLinks.map((category) => (
                  <li key={category}>
                    <Link
                      href={`/thambulam?category=${encodeURIComponent(category)}`}
                      className="text-cream/75 hover:text-gold-300 transition-colors"
                    >
                      {category}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="space-y-2 text-sm pt-2 border-t border-gold-500/15">
                {jewelleryLinks.map((category) => (
                  <li key={category}>
                    <Link
                      href={`/jewellery?category=${encodeURIComponent(category)}`}
                      className="text-cream/75 hover:text-gold-300 transition-colors"
                    >
                      {category}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-gold-300 tracking-wide mb-4">
              Connect With Us
            </h3>
            <ul className="space-y-3 text-sm text-cream/80">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="w-4 h-4 text-gold-300 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{siteConfig.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="w-4 h-4 text-gold-300 shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={`tel:${siteConfig.displayPhone.replace(/\s+/g, "")}`}
                  className="hover:text-gold-300 transition-colors"
                >
                  {siteConfig.displayPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail
                  className="w-4 h-4 text-gold-300 shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="hover:text-gold-300 transition-colors"
                >
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock
                  className="w-4 h-4 text-gold-300 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{siteConfig.workingHours}</span>
              </li>
            </ul>

            {/* Social Media Links */}
            <div className="mt-5 flex items-center gap-3">
              <a
                href={siteConfig.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Dhavitara on Instagram"
                className="w-9 h-9 rounded-full border border-gold-300/30 bg-maroon-900/80 flex items-center justify-center text-cream/80 hover:text-gold-300 hover:border-gold-300 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href={siteConfig.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Dhavitara on Facebook"
                className="w-9 h-9 rounded-full border border-gold-300/30 bg-maroon-900/80 flex items-center justify-center text-cream/80 hover:text-gold-300 hover:border-gold-300 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href={siteConfig.socialLinks.pinterest}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Explore Dhavitara on Pinterest"
                className="w-9 h-9 rounded-full border border-gold-300/30 bg-maroon-900/80 flex items-center justify-center text-cream/80 hover:text-gold-300 hover:border-gold-300 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="9.5" />
                  <path d="M9.5 19.5l1.6-6.2c-.4-.8-.6-1.9-.2-3 .5-1.4 1.8-2.3 3.1-2 1.2.2 1.9 1.3 1.5 2.7-.4 1.5-1.2 3.1-2.5 3.1-.8 0-1.3-.6-1.1-1.4" strokeLinecap="round" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-gold-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream/60">
          <p>
            © {new Date().getFullYear()} {siteConfig.brandTitle}. All rights
            reserved.
          </p>
          <p className="font-serif italic text-sm text-gold-300/80">
            Crafted with devotion for auspicious Karnataka celebrations
          </p>
        </div>
      </div>
    </footer>
  );
}
