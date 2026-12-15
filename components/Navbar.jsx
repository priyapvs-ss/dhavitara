"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, MessageCircle } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { getWhatsAppUrl } from "@/config/site";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Thambulam", href: "/thambulam" },
  { label: "Antique Jewellery", href: "/jewellery" },
  { label: "Collections", href: "/#collections" },
  { label: "About Us", href: "/#about-us" },
  { label: "Contact", href: "/#footer-contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isLinkActive = (href) => {
    if (href === "/") return pathname === "/";
    if (href === "/thambulam") return pathname.startsWith("/thambulam");
    if (href === "/jewellery") return pathname.startsWith("/jewellery");
    return false;
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled || mobileOpen
          ? "bg-ivory/95 backdrop-blur-md shadow-[0_4px_24px_rgba(77,13,25,0.06)] border-b border-sand-border"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4"
      >
        <Link
          href="/"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded-lg min-w-0"
          aria-label="Dhavitara – Beauty of Tradition Home"
        >
          <BrandLogo />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-6 xl:gap-8">
          {navLinks.map((link) => {
            const isActive = isLinkActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-sm font-medium tracking-wide whitespace-nowrap transition-colors duration-200 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded ${
                  isActive
                    ? "text-maroon-800 font-semibold"
                    : "text-ink-muted hover:text-maroon-800"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-gradient-to-r from-gold-500 via-maroon-800 to-gold-500 rounded-full" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Desktop CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200 border border-gold-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2"
          >
            <MessageCircle className="w-4 h-4 text-gold-300" aria-hidden="true" />
            <span>Enquire Now</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center p-2.5 rounded-xl border border-sand-border bg-cream text-maroon-900 hover:bg-cream-dark transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      <div
        id="mobile-menu"
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-sand-border/70 bg-ivory ${
          mobileOpen
            ? "max-h-[calc(100dvh-4rem)] overflow-y-auto opacity-100"
            : "max-h-0 opacity-0 border-t-0"
        }`}
      >
        <div className="px-4 py-4 space-y-1.5">
          {navLinks.map((link) => {
            const isActive = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blush-50 text-maroon-900 border border-blush-200"
                    : "text-ink-muted hover:bg-cream hover:text-maroon-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="pt-2">
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-maroon-800 text-ivory text-sm font-medium shadow-sm hover:bg-maroon-900 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-gold-300" aria-hidden="true" />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
