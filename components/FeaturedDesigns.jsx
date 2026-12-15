"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { galleryItems, MAIN_COLLECTION_KEYS } from "@/data/gallery";
import DesignCard from "./DesignCard";
import LightboxModal from "./LightboxModal";

const FEATURED_TABS = [
  { key: "All", label: "All Highlights" },
  { key: MAIN_COLLECTION_KEYS.THAMBULAM, label: "Thambulam" },
  { key: MAIN_COLLECTION_KEYS.JEWELLERY, label: "Antique Jewellery" },
];

export default function FeaturedDesigns({ items = galleryItems }) {
  const [activeTab, setActiveTab] = useState("All");
  const [selectedIndex, setSelectedIndex] = useState(null);

  const featured = useMemo(() => {
    const allFeatured = items.filter((item) => item.featured);
    if (activeTab === "All") {
      // Balance both collections cleanly on initial view (3 Thambulam + 3 Antique Jewellery)
      const thambulam = allFeatured
        .filter((i) => i.mainCollection === MAIN_COLLECTION_KEYS.THAMBULAM)
        .slice(0, 3);
      const jewellery = allFeatured
        .filter((i) => i.mainCollection === MAIN_COLLECTION_KEYS.JEWELLERY)
        .slice(0, 3);
      return [...thambulam, ...jewellery];
    }
    return allFeatured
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
        : "/gallery";

  const viewAllLabel =
    activeTab === MAIN_COLLECTION_KEYS.THAMBULAM
      ? "Explore All Thambulam"
      : activeTab === MAIN_COLLECTION_KEYS.JEWELLERY
        ? "Explore All Jewellery"
        : "View Full Gallery";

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
              className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-full bg-cream border border-sand-border"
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

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7 lg:gap-8">
          {featured.map((item, idx) => (
            <DesignCard
              key={item.id}
              item={item}
              onPreview={() => setSelectedIndex(idx)}
            />
          ))}
        </div>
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
