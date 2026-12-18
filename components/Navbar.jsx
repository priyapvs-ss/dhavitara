"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, MessageCircle, ChevronRight, ChevronDown } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { getWhatsAppUrl } from "@/config/site";
import { DEFAULT_COLLECTIONS } from "@/data/gallery";

export default function Navbar({ collections = DEFAULT_COLLECTIONS }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const collectionNavLinks = useMemo(
    () =>
      (collections.length > 0 ? collections : DEFAULT_COLLECTIONS).map((col) => ({
        label: col.shortLabel || col.name,
        href: col.href || `/collections/${col.slug}`,
        slug: col.slug,
      })),
    [collections]
  );

  // Keep desktop nav clean: show up to 5 inline collection links; overflow into dropdown
  const primaryDesktopCollections = useMemo(
    () =>
      collectionNavLinks.length <= 5
        ? collectionNavLinks
        : collectionNavLinks.slice(0, 4),
    [collectionNavLinks]
  );
  const overflowDesktopCollections = useMemo(
    () =>
      collectionNavLinks.length <= 5 ? [] : collectionNavLinks.slice(4),
    [collectionNavLinks]
  );

  const allMobileLinks = useMemo(
    () => [
      { label: "Home", href: "/" },
      ...collectionNavLinks,
      { label: "Contact", href: "/#footer-contact" },
    ],
    [collectionNavLinks]
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileOpen]);

  const isLinkActive = (link) => {
    if (link.href === "/") return pathname === "/";
    if (link.href.startsWith("/#")) return false;
    if (pathname === link.href || pathname.startsWith(`${link.href}/`)) return true;
    if (link.slug && pathname.startsWith(`/collections/${link.slug}`)) return true;
    return false;
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled || mobileOpen
            ? "bg-ivory/95 backdrop-blur-md shadow-[0_4px_24px_rgba(77,13,25,0.06)] border-b border-sand-border"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="relative max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-[68px] sm:h-20 flex items-center justify-between gap-2 sm:gap-4"
        >
          {/* Mobile / Tablet Left Menu Button (Compact Soft Champagne Gold Medallion) */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-gold-100 via-gold-300 to-gold-500 text-maroon-900 border border-gold-500/80 ring-1 ring-ivory/90 shadow-[0_3px_10px_rgba(135,99,25,0.2)] hover:from-gold-50 hover:via-gold-300 hover:to-gold-500 active:scale-95 transition-all duration-200 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 cursor-pointer"
            aria-expanded={mobileOpen}
            aria-controls="mobile-sidebar"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? (
              <X className="w-3.5 h-3.5 text-maroon-950" strokeWidth={2.25} aria-hidden="true" />
            ) : (
              <span className="flex flex-col items-start justify-center gap-[3px]" aria-hidden="true">
                <span className="w-[13px] h-[1.5px] rounded-full bg-maroon-900" />
                <span className="w-[9px] h-[1.5px] rounded-full bg-maroon-700" />
                <span className="w-[13px] h-[1.5px] rounded-full bg-maroon-900" />
              </span>
            )}
          </button>

          {/* Brand Logo: Centered on mobile/tablet (<lg), Left-aligned on desktop (lg+) */}
          <Link
            href="/"
            className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded-lg min-w-0 max-w-[calc(100%-6rem)] lg:max-w-none"
            aria-label="Dhavitara – Beauty of Tradition Home"
          >
            <BrandLogo />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-7">
            <Link
              href="/"
              className={`relative text-sm font-medium tracking-wide whitespace-nowrap transition-colors duration-200 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded ${
                pathname === "/"
                  ? "text-maroon-800 font-semibold"
                  : "text-ink-muted hover:text-maroon-800"
              }`}
            >
              Home
              {pathname === "/" && (
                <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-gradient-to-r from-gold-500 via-maroon-800 to-gold-500 rounded-full" />
              )}
            </Link>

            {primaryDesktopCollections.map((link) => {
              const isActive = isLinkActive(link);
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

            {overflowDesktopCollections.length > 0 && (
              <div
                className="relative"
                onMouseEnter={() => setMoreOpen(true)}
                onMouseLeave={() => setMoreOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMoreOpen((prev) => !prev)}
                  aria-expanded={moreOpen}
                  className="inline-flex items-center gap-1 text-sm font-medium tracking-wide whitespace-nowrap py-1 text-ink-muted hover:text-maroon-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded"
                >
                  <span>More</span>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                {moreOpen && (
                  <div className="absolute left-0 top-full pt-2 w-56 z-50">
                    <div className="rounded-2xl bg-ivory border border-gold-300/80 shadow-xl py-2">
                      {overflowDesktopCollections.map((link) => {
                        const isActive = isLinkActive(link);
                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setMoreOpen(false)}
                            className={`block px-4 py-2 text-sm transition-colors ${
                              isActive
                                ? "bg-blush-50 text-maroon-900 font-semibold"
                                : "text-ink-muted hover:bg-cream hover:text-maroon-900"
                            }`}
                          >
                            {link.label}
                          </Link>
                        );
                      })}
                      <div className="my-1 border-t border-sand-border/70" />
                      <Link
                        href="/gallery"
                        onClick={() => setMoreOpen(false)}
                        className="block px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gold-700 hover:bg-cream"
                      >
                        All Collections
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            <Link
              href="/#footer-contact"
              className="relative text-sm font-medium tracking-wide whitespace-nowrap transition-colors duration-200 py-1 text-ink-muted hover:text-maroon-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded"
            >
              Contact
            </Link>
          </div>

          {/* Right Action: Spacer on mobile (<sm), WhatsApp CTA on sm+ */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="w-8 sm:hidden" aria-hidden="true" />
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200 border border-gold-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2"
            >
              <MessageCircle className="w-4 h-4 text-gold-300" aria-hidden="true" />
              <span>Enquire Now</span>
            </a>
          </div>
        </nav>
      </header>

      {/* Mobile / Tablet Left Sidebar Flyout Drawer (hidden on lg+ desktop) */}
      <div
        id="mobile-sidebar"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        aria-hidden={!mobileOpen}
        className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-300 ${
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Dark Maroon Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-maroon-950/60 backdrop-blur-xs"
        />

        {/* Left Flyout Sidebar Panel */}
        <aside
          className={`relative h-full w-[82%] max-w-[320px] bg-ivory border-r border-gold-300/70 shadow-[12px_0_40px_rgba(77,13,25,0.22)] flex flex-col transform transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Sidebar Header */}
          <div className="px-4 h-16 sm:h-20 flex items-center justify-between gap-2 border-b border-sand-border bg-cream/70 shrink-0">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded-lg min-w-0"
              aria-label="Dhavitara – Beauty of Tradition Home"
            >
              <BrandLogo />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-gold-400/60 bg-ivory text-maroon-900 hover:bg-gold-50 shadow-2xs transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Sidebar Navigation Links */}
          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-700">
              Explore Collections
            </p>
            {allMobileLinks.map((link) => {
              const isActive = isLinkActive(link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-blush-50 text-maroon-900 border border-blush-200 font-semibold shadow-2xs"
                      : "text-ink-muted hover:bg-cream hover:text-maroon-900"
                  }`}
                >
                  <span>{link.label}</span>
                  <ChevronRight
                    className={`w-4 h-4 ${
                      isActive ? "text-maroon-800" : "text-gold-600/70"
                    }`}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>

          {/* Sidebar Footer WhatsApp CTA */}
          <div className="p-4 border-t border-sand-border bg-cream/60 space-y-2 shrink-0">
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-maroon-800 text-ivory text-sm font-semibold shadow-sm hover:bg-maroon-900 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-gold-300" aria-hidden="true" />
              <span>Enquire on WhatsApp</span>
            </a>
            <p className="text-center text-[10px] uppercase tracking-[0.18em] text-gold-700 font-medium">
              Karnataka Heritage Craft
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
