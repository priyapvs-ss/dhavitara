"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { galleryItems, MAIN_COLLECTION_KEYS } from "@/data/gallery";
import { getWhatsAppUrl } from "@/config/site";
import DesignCard from "./DesignCard";
import LightboxModal from "./LightboxModal";

const FEATURED_TABS = [
  { key: "All", label: "All Highlights" },
  { key: MAIN_COLLECTION_KEYS.THAMBULAM, label: "Thambulam" },
  { key: MAIN_COLLECTION_KEYS.JEWELLERY, label: "Antique Jewellery" },
  { key: MAIN_COLLECTION_KEYS.SAREES, label: "Sarees" },
  { key: MAIN_COLLECTION_KEYS.KURTA_SETS, label: "Kurta Sets" },
];

export default function FeaturedDesigns({ items = galleryItems }) {
  const [activeTab, setActiveTab] = useState("All");
  const [selectedIndex, setSelectedIndex] = useState(null);

  const featured = useMemo(() => {
    const flagged = items.filter((item) => item.featured);
    const pool = flagged.length > 0 ? flagged : items;

    if (activeTab === "All") {
      const thambulam = pool
        .filter((i) => i.mainCollection === MAIN_COLLECTION_KEYS.THAMBULAM)
        .slice(0, 3);
      const jewellery = pool
        .filter((i) => i.mainCollection === MAIN_COLLECTION_KEYS.JEWELLERY)
        .slice(0, 3);
      const combined = [...thambulam, ...jewellery];
      return combined.length > 0 ? combined : pool.slice(0, 6);
    }

    return pool
      .filter((item) => item.mainCollection === activeTab)
      .slice(0, 6);
  }, [items, activeTab]);

  const selectedItem =
    selectedIndex !== null ? featured[selectedIndex] : null;

  const viewAllHref =
    activeTab === MAIN_COLLECTION_KEYS.THAMBULAM
      ? "/thambulam"
      : activeTab === MAIN_COLLECTION_KEYS.JEWELLERY
        ? "/jewellery"
        : activeTab === MAIN_COLLECTION_KEYS.SAREES
          ? "/sarees"
          : activeTab === MAIN_COLLECTION_KEYS.KURTA_SETS
            ? "/kurta-sets"
            : "/gallery";

  const viewAllLabel =
    activeTab === "All" ? "View Full Gallery" : `Explore All ${activeTab}`;

  return (
    <section className="py-16 sm:py-24 bg-ivory/80 backdrop-blur-[2px] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-700">
              Curated Showcase
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-maroon-950 leading-tight">
              Featured Thambulam &amp; Antique Jewellery
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
              Explore our signature Karnataka bridal, traditional, and heirloom
              Tambula platters alongside close-up Antique, Temple, Kemp &amp;
              Lakshmi jewellery pieces.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* Collection Filter Tabs */}
            <div
              className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-cream border border-sand-border"
              role="tablist"
              aria-label="Filter featured designs by collection"
            >
              {FEATURED_TABS.map((tab) => {
                const isSelected = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveTab(tab.key);
                      setSelectedIndex(null);
                    }}
                    className={`px-2.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-sm font-medium text-center truncate transition-all cursor-pointer ${
                      isSelected
                        ? "bg-maroon-800 text-ivory shadow-xs"
                        : "text-ink-muted hover:text-maroon-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <Link
              href={viewAllHref}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-gold-500/60 bg-cream hover:bg-gold-50 text-maroon-900 text-sm font-semibold transition-colors group"
            >
              <span>{viewAllLabel}</span>
              <ArrowRight
                className="w-4 h-4 text-gold-700 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Grid or Clean Empty State */}
        {featured.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-7 lg:gap-8">
            {featured.map((item, idx) => (
              <DesignCard
                key={item.id}
                item={item}
                onPreview={() => setSelectedIndex(idx)}
              />
            ))}
          </div>
        ) : (
          <div className="py-12 sm:py-14 px-5 sm:px-6 text-center rounded-3xl bg-gradient-to-b from-cream/75 to-ivory border border-sand-border max-w-2xl mx-auto">
            <div className="w-14 h-14 mx-auto rounded-full bg-blush-50 border border-gold-300/70 flex items-center justify-center text-maroon-800 mb-4 shadow-xs">
              <Sparkles className="w-6 h-6 text-gold-600" aria-hidden="true" />
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-maroon-900">
              {activeTab === MAIN_COLLECTION_KEYS.THAMBULAM
                ? "No Thambulam Designs Uploaded Yet"
                : activeTab === MAIN_COLLECTION_KEYS.JEWELLERY
                  ? "No Antique Jewellery Uploaded Yet"
                  : "Collections Are Being Curated"}
            </h3>
            <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
              {activeTab === MAIN_COLLECTION_KEYS.THAMBULAM
                ? "Fresh handcrafted Karnataka Thambulam, Bagina, and wedding decor designs will appear here once added. Contact us on WhatsApp for custom orders."
                : activeTab === MAIN_COLLECTION_KEYS.JEWELLERY
                  ? "Curated Temple, Kemp, Lakshmi, and Antique Gold jewellery pieces will appear here once added. Enquire on WhatsApp for bespoke bridal styling."
                  : "New Thambulam and Antique Jewellery designs will appear here shortly. Reach out on WhatsApp for custom bookings and previews."}
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={getWhatsAppUrl(
                  undefined,
                  activeTab === "All" ? undefined : activeTab
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-sm font-semibold shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-gold-300" aria-hidden="true" />
                <span>Enquire on WhatsApp</span>
              </a>

              {activeTab !== "All" && items.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("All");
                    setSelectedIndex(null);
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 rounded-full border border-gold-500/60 bg-cream hover:bg-gold-50 text-maroon-900 text-sm font-semibold transition-colors cursor-pointer"
                >
                  View All Highlights
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <LightboxModal
        item={selectedItem}
        onClose={() => setSelectedIndex(null)}
        hasPrev={selectedIndex !== null && selectedIndex > 0}
        hasNext={selectedIndex !== null && selectedIndex < featured.length - 1}
        onPrev={() =>
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev))
        }
        onNext={() =>
          setSelectedIndex((prev) =>
            prev < featured.length - 1 ? prev + 1 : prev
          )
        }
      />
    </section>
  );
}
