"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { DEFAULT_COLLECTIONS, galleryItems } from "@/data/gallery";
import { getWhatsAppUrl } from "@/config/site";
import DesignCard from "./DesignCard";
import LightboxModal from "./LightboxModal";

export default function FeaturedDesigns({
  collections = DEFAULT_COLLECTIONS,
  items = galleryItems,
}) {
  const activeCollections =
    collections.length > 0 ? collections : DEFAULT_COLLECTIONS;

  const featuredTabs = useMemo(
    () => [
      { key: "All", label: "All Highlights", href: "/gallery" },
      ...activeCollections.map((c) => ({
        key: c.name,
        label: c.shortLabel || c.name,
        href: c.href || `/collections/${c.slug}`,
        collectionId: c.collectionId,
      })),
    ],
    [activeCollections]
  );

  const [activeTab, setActiveTab] = useState("All");
  const [selectedIndex, setSelectedIndex] = useState(null);

  const resolvedActiveTab = useMemo(() => {
    if (activeTab === "All") return "All";
    return featuredTabs.some((t) => t.key === activeTab) ? activeTab : "All";
  }, [activeTab, featuredTabs]);

  const featured = useMemo(() => {
    const flagged = items.filter((item) => item.featured);
    const pool = flagged.length > 0 ? flagged : items;

    if (resolvedActiveTab === "All") {
      // Interleave highlights across active collections up to 6 items
      const buckets = activeCollections.map((col) =>
        pool.filter(
          (i) =>
            i.collectionId === col.collectionId || i.mainCollection === col.name
        )
      );
      const picked = [];
      for (let round = 0; picked.length < 6; round++) {
        let addedInRound = false;
        for (const bucket of buckets) {
          if (bucket[round] && picked.length < 6) {
            picked.push(bucket[round]);
            addedInRound = true;
          }
        }
        if (!addedInRound) break;
      }
      return picked.length > 0 ? picked : pool.slice(0, 6);
    }

    return pool
      .filter((item) => item.mainCollection === resolvedActiveTab)
      .slice(0, 6);
  }, [items, resolvedActiveTab, activeCollections]);

  const selectedItem =
    selectedIndex !== null ? featured[selectedIndex] : null;

  const activeTabMeta = featuredTabs.find((t) => t.key === resolvedActiveTab);
  const viewAllHref = activeTabMeta?.href || "/gallery";
  const viewAllLabel =
    resolvedActiveTab === "All"
      ? "View Full Gallery"
      : `Explore All ${resolvedActiveTab}`;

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
              Featured Collection Highlights
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
              Explore our signature handcrafted designs across every Dhavitara
              collection — click any design for close-up photos or WhatsApp
              enquiries.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* Dynamic Collection Filter Tabs */}
            <div
              className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-cream border border-sand-border"
              role="tablist"
              aria-label="Filter featured designs by collection"
            >
              {featuredTabs.map((tab) => {
                const isSelected = resolvedActiveTab === tab.key;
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
              {resolvedActiveTab === "All"
                ? "Collections Are Being Curated"
                : `No ${resolvedActiveTab} Designs Uploaded Yet`}
            </h3>
            <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
              Fresh handcrafted pieces for{" "}
              {resolvedActiveTab === "All"
                ? "our collections"
                : resolvedActiveTab}{" "}
              will appear here once added. Reach out on WhatsApp for custom
              orders and previews.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={getWhatsAppUrl(
                  undefined,
                  resolvedActiveTab === "All" ? undefined : resolvedActiveTab
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-sm font-semibold shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-gold-300" aria-hidden="true" />
                <span>Enquire on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Preview Modal */}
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
