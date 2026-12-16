"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Search, Sparkles, RotateCcw, X, MessageCircle } from "lucide-react";
import {
  GALLERY_CATEGORIES,
  galleryItems,
  MAIN_COLLECTION_KEYS,
  VALID_MAIN_COLLECTIONS,
} from "@/data/gallery";
import { getWhatsAppUrl } from "@/config/site";
import DesignCard from "./DesignCard";
import LightboxModal from "./LightboxModal";

const COLLECTION_OPTIONS = [
  { key: "All", label: "All Collections" },
  { key: MAIN_COLLECTION_KEYS.THAMBULAM, label: "Thambulam" },
  { key: MAIN_COLLECTION_KEYS.JEWELLERY, label: "Antique Jewellery" },
  { key: MAIN_COLLECTION_KEYS.SAREES, label: "Sarees" },
  { key: MAIN_COLLECTION_KEYS.KURTA_SETS, label: "Kurta Sets" },
];

export default function GalleryClient({
  initialItems = galleryItems,
  initialCategories = GALLERY_CATEGORIES,
  categoriesByCollection = {},
  lockedCollection = null,
}) {
  const items = initialItems;
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const collectionParam = searchParams.get("collection");
  const categoryParam = searchParams.get("category");

  const resolvedInitialCollection = lockedCollection
    ? lockedCollection
    : VALID_MAIN_COLLECTIONS.includes(collectionParam)
      ? collectionParam
      : "All";

  const [activeCollection, setActiveCollection] = useState(
    resolvedInitialCollection
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);

  // Scoped items & subcategory pills for the active collection
  const collectionItems = useMemo(() => {
    if (activeCollection === "All") return items;
    return items.filter((item) => item.mainCollection === activeCollection);
  }, [items, activeCollection]);

  const categories = useMemo(() => {
    if (activeCollection !== "All" && categoriesByCollection[activeCollection]) {
      return categoriesByCollection[activeCollection];
    }
    return initialCategories;
  }, [activeCollection, categoriesByCollection, initialCategories]);

  const initialCategory = categories.includes(categoryParam)
    ? categoryParam
    : "All";

  const [activeCategory, setActiveCategory] = useState(initialCategory);

  useEffect(() => {
    if (!lockedCollection) {
      if (VALID_MAIN_COLLECTIONS.includes(collectionParam)) {
        setActiveCollection(collectionParam);
      } else {
        setActiveCollection("All");
      }
    }
  }, [collectionParam, lockedCollection]);

  useEffect(() => {
    if (categoryParam && categories.includes(categoryParam)) {
      setActiveCategory(categoryParam);
    } else if (!categoryParam || !categories.includes(categoryParam)) {
      setActiveCategory("All");
    }
  }, [categoryParam, categories]);

  const syncUrl = (nextCollection, nextCategory) => {
    const params = new URLSearchParams();
    if (!lockedCollection && nextCollection && nextCollection !== "All") {
      params.set("collection", nextCollection);
    }
    if (nextCategory && nextCategory !== "All") {
      params.set("category", nextCategory);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleCollectionChange = (nextCollection) => {
    setActiveCollection(nextCollection);
    setActiveCategory("All");
    setSelectedIndex(null);
    syncUrl(nextCollection, "All");
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setSelectedIndex(null);
    syncUrl(activeCollection, category);
  };

  const collectionCounts = useMemo(() => {
    const counts = { All: items.length };
    for (const key of VALID_MAIN_COLLECTIONS) {
      counts[key] = items.filter((i) => i.mainCollection === key).length;
    }
    return counts;
  }, [items]);

  const categoryCounts = useMemo(() => {
    const counts = { All: collectionItems.length };
    for (const cat of categories) {
      if (cat !== "All") {
        counts[cat] = collectionItems.filter(
          (item) => item.category === cat
        ).length;
      }
    }
    return counts;
  }, [collectionItems, categories]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return collectionItems.filter((item) => {
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        item.category.toLowerCase().includes(query) ||
        (item.clothType && item.clothType.toLowerCase().includes(query)) ||
        (item.mainCollection &&
          item.mainCollection.toLowerCase().includes(query)) ||
        (item.tag && item.tag.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [collectionItems, activeCategory, searchQuery]);

  const selectedItem =
    selectedIndex !== null ? filteredItems[selectedIndex] : null;

  const resetFilters = () => {
    setSearchQuery("");
    if (lockedCollection) {
      handleCategoryChange("All");
    } else {
      setActiveCollection("All");
      setActiveCategory("All");
      setSelectedIndex(null);
      router.replace(pathname, { scroll: false });
    }
  };

  const hasActiveFilters =
    activeCategory !== "All" ||
    searchQuery.trim() !== "" ||
    (!lockedCollection && activeCollection !== "All");

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Filter & Search Bar (hidden when no items exist yet) */}
      {(lockedCollection ? collectionItems.length > 0 : items.length > 0) && (
        <div className="bg-cream/90 border border-sand-border rounded-3xl p-4 sm:p-6 shadow-xs space-y-5">
        {/* Top-Level Collection Switcher (shown on unified /gallery page) */}
        {!lockedCollection && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar md:flex-wrap pb-4 border-b border-sand-border/70">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted mr-1 shrink-0">
              Collection:
            </span>
            {COLLECTION_OPTIONS.map((opt) => {
              const isSelected = activeCollection === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleCollectionChange(opt.key)}
                  className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                    isSelected
                      ? "bg-gold-500 text-maroon-950 shadow-xs border border-gold-600"
                      : "bg-ivory text-maroon-900 border border-sand-border hover:border-gold-500/70"
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-maroon-950/15 text-maroon-950"
                        : "bg-cream text-ink-muted"
                    }`}
                  >
                    {collectionCounts[opt.key] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          {/* Subcategory Filter Pills (horizontal swipe on mobile, wrapped grid on md+) */}
          <div
            className="flex md:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0 -mx-1 px-1 md:mx-0 md:px-0"
            role="tablist"
            aria-label="Filter designs by category"
          >
            {categories.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleCategoryChange(category)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                    isSelected
                      ? "bg-maroon-800 text-ivory shadow-sm border border-maroon-800"
                      : "bg-ivory text-ink-muted hover:text-maroon-900 hover:border-gold-500/70 border border-sand-border"
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-maroon-950/50 text-gold-300"
                        : "bg-cream text-ink-muted"
                    }`}
                  >
                    {categoryCounts[category] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-gold-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedIndex(null);
              }}
              placeholder={
                activeCollection === MAIN_COLLECTION_KEYS.JEWELLERY
                  ? "Search haram, Kemp, Lakshmi, bangles..."
                  : activeCollection === MAIN_COLLECTION_KEYS.THAMBULAM
                    ? "Search brass, silk, Bagina, jasmine..."
                    : "Search Thambulam, Kemp, haram, silk..."
              }
              aria-label="Search gallery designs"
              className="w-full pl-10 pr-9 py-2.5 rounded-full bg-ivory border border-sand-border text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-maroon-900 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Result Summary */}
        <div className="flex items-center justify-between text-xs text-ink-muted pt-1 border-t border-sand-border/60">
          <p>
            Showing{" "}
            <span className="font-semibold text-maroon-900">
              {filteredItems.length}
            </span>{" "}
            {filteredItems.length === 1 ? "design" : "designs"}
            {activeCollection !== "All" ? ` in ${activeCollection}` : ""}
            {activeCategory !== "All" ? ` · ${activeCategory}` : ""}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-medium text-maroon-800 hover:text-maroon-950 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
        </div>
      )}

      {/* Gallery Grid or Attractive Empty State */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-7 lg:gap-8 animate-fade-up">
          {filteredItems.map((item, idx) => (
            <DesignCard
              key={item.id}
              item={item}
              priority={idx < 3}
              onPreview={() => setSelectedIndex(idx)}
            />
          ))}
        </div>
      ) : (
        <div className="py-14 sm:py-20 px-5 sm:px-6 text-center rounded-3xl bg-gradient-to-b from-cream/80 to-ivory border border-sand-border max-w-2xl mx-auto">
          <div className="w-16 h-16 mx-auto rounded-full bg-blush-50 border border-gold-300/70 flex items-center justify-center text-maroon-800 mb-5 shadow-xs">
            <Sparkles className="w-7 h-7 text-gold-600" aria-hidden="true" />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-maroon-900">
            {searchQuery.trim()
              ? "No Matching Designs Found"
              : collectionItems.length === 0
                ? activeCollection === "All"
                  ? "Gallery Designs Coming Soon"
                  : `No ${activeCollection} Designs Uploaded Yet`
                : `No Designs in ${activeCategory} Yet`}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-ink-muted max-w-md mx-auto leading-relaxed">
            {searchQuery.trim()
              ? `We couldn't find any designs matching "${searchQuery}". Try clearing your search or exploring all categories.`
              : collectionItems.length === 0
                ? activeCollection === MAIN_COLLECTION_KEYS.JEWELLERY
                  ? "Curated Temple, Kemp, Lakshmi, and Antique Gold jewellery pieces will appear here once added. Contact us on WhatsApp for custom bridal enquiries."
                  : activeCollection === MAIN_COLLECTION_KEYS.THAMBULAM
                    ? "Handcrafted Karnataka Thambulam, Bagina, and wedding decor designs will appear here once added. Contact us on WhatsApp for custom orders."
                    : "New handcrafted Thambulam and Antique Jewellery designs are being added. Enquire directly on WhatsApp for custom orders and previews."
                : `No designs have been added to ${activeCategory} yet. Browse other categories or contact us on WhatsApp for custom ${activeCategory} requests.`}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            {collectionItems.length === 0 ? (
              <>
                <a
                  href={getWhatsAppUrl(
                    undefined,
                    activeCollection === "All" ? undefined : activeCollection
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-sm font-semibold shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-gold-300" aria-hidden="true" />
                  <span>Enquire on WhatsApp</span>
                </a>
                {!lockedCollection &&
                  activeCollection !== "All" &&
                  items.length > 0 && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-gold-500/60 bg-cream hover:bg-gold-50 text-maroon-900 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-gold-700" aria-hidden="true" />
                      <span>Browse All Collections</span>
                    </button>
                  )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-gold-300" aria-hidden="true" />
                  <span>
                    {searchQuery.trim()
                      ? "Reset Search & Filters"
                      : `View All ${
                          activeCollection === "All"
                            ? "Designs"
                            : activeCollection
                        }`}
                  </span>
                </button>
                <a
                  href={getWhatsAppUrl(
                    undefined,
                    activeCollection === "All" ? undefined : activeCollection
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-gold-500/60 bg-cream hover:bg-gold-50 text-maroon-900 text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#1E8E5A]" aria-hidden="true" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </>
            )}
          </div>
        </div>
      )}

      {/* Lightbox Preview Modal */}
      <LightboxModal
        item={selectedItem}
        onClose={() => setSelectedIndex(null)}
        hasPrev={selectedIndex !== null && selectedIndex > 0}
        hasNext={
          selectedIndex !== null && selectedIndex < filteredItems.length - 1
        }
        onPrev={() =>
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev))
        }
        onNext={() =>
          setSelectedIndex((prev) =>
            prev < filteredItems.length - 1 ? prev + 1 : prev
          )
        }
      />
    </div>
  );
}
