import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  CATEGORY_DETAILS,
  galleryItems,
  MAIN_COLLECTION_KEYS,
  MAIN_COLLECTIONS,
} from "@/data/gallery";

function CollectionGroup({
  collectionMeta,
  entries,
  items,
  gridClassName,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-sand-border/80">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-700">
            {collectionMeta.subtitle}
          </span>
          <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-maroon-950">
            {collectionMeta.label}
          </h3>
          <p className="mt-1 text-sm text-ink-muted max-w-2xl">
            {collectionMeta.description}
          </p>
        </div>

        <Link
          href={collectionMeta.href}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-4 py-2 rounded-full bg-ivory hover:bg-gold-50 border border-gold-500/60 text-maroon-900 text-xs sm:text-sm font-semibold transition-colors group shrink-0"
        >
          <span>Explore {collectionMeta.shortLabel}</span>
          <ArrowRight
            className="w-3.5 h-3.5 text-gold-700 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      <div className={gridClassName}>
        {entries.map(([name, meta]) => {
          const count = items.filter(
            (i) =>
              i.category === name &&
              i.mainCollection === collectionMeta.key
          ).length;

          return (
            <Link
              key={`${collectionMeta.key}-${name}`}
              href={`${collectionMeta.href}?category=${encodeURIComponent(name)}`}
              className="group relative flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-ivory border border-sand-border hover:border-gold-500 shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 bg-gold-50 px-2.5 py-1 rounded-full border border-gold-300/50">
                    {count} {count === 1 ? "Design" : "Designs"}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 text-maroon-800/50 group-hover:text-maroon-800 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
                <h4 className="font-serif text-lg sm:text-xl font-semibold text-maroon-900 group-hover:text-maroon-700 transition-colors leading-snug">
                  {name}
                </h4>
                <p className="mt-1 text-xs font-medium text-gold-700">
                  {meta.subtitle}
                </p>
              </div>

              <p className="mt-3.5 text-xs text-ink-muted leading-relaxed">
                {meta.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function CollectionsShowcase({
  items = galleryItems,
  categoriesByCollection = {},
}) {
  const buildEntriesFor = (collectionKey) => {
    const baseList = MAIN_COLLECTIONS[collectionKey].categories;
    const dynamicList = (categoriesByCollection[collectionKey] || []).filter(
      (c) => c !== "All" && !baseList.includes(c)
    );
    return [...baseList, ...dynamicList].map((name) => [
      name,
      CATEGORY_DETAILS[name] || {
        subtitle: "Curated Custom Collection",
        description: `Bespoke ${collectionKey} creations freshly added by Dhavitara – Beauty of Tradition.`,
      },
    ]);
  };

  const thambulamEntries = buildEntriesFor(MAIN_COLLECTION_KEYS.THAMBULAM);
  const jewelleryEntries = buildEntriesFor(MAIN_COLLECTION_KEYS.JEWELLERY);

  return (
    <section
      id="collections"
      className="py-16 sm:py-20 bg-cream/80 backdrop-blur-[2px] border-y border-sand-border/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-700">
            Explore By Collection
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-maroon-950">
            Our Signature Collections
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-muted">
            From sacred Dhare Muhurta &amp; Bagina trays to heirloom Temple,
            Kemp, and Antique Gold jewellery, select any category to explore.
          </p>
        </div>

        {/* A. Thambulam & Traditional Wedding Collections */}
        <CollectionGroup
          collectionMeta={MAIN_COLLECTIONS[MAIN_COLLECTION_KEYS.THAMBULAM]}
          entries={thambulamEntries}
          items={items}
          gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5"
        />

        {/* B. Antique & Traditional Jewellery Collections */}
        <CollectionGroup
          collectionMeta={MAIN_COLLECTIONS[MAIN_COLLECTION_KEYS.JEWELLERY]}
          entries={jewelleryEntries}
          items={items}
          gridClassName="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5"
        />
      </div>
    </section>
  );
}
