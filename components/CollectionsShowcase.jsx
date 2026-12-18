import Link from "next/link";
import { Sparkles } from "lucide-react";
import { DEFAULT_COLLECTIONS, galleryItems } from "@/data/gallery";
import GalleryImage from "./GalleryImage";

export default function CollectionsShowcase({
  collections = DEFAULT_COLLECTIONS,
  items = galleryItems,
}) {
  const activeCollections =
    collections.length > 0 ? collections : DEFAULT_COLLECTIONS;

  const collectionCards = activeCollections.map((meta) => {
    const matchingItems = items.filter(
      (item) =>
        item.collectionId === meta.collectionId ||
        item.mainCollection === meta.name
    );

    return {
      key: meta.collectionId || meta.slug || meta.name,
      title: meta.cardTitle || meta.shortLabel || meta.name,
      href: meta.href || `/collections/${meta.slug}`,
      // Display only the collection's own configured cover image; never substitute a random image
      image: meta.coverImage || "",
      count: matchingItems.length,
      alt: `${meta.title || meta.name} — Dhavitara`,
    };
  });

  if (collectionCards.length === 0) return null;

  return (
    <section
      id="collections"
      className="py-14 sm:py-20 bg-cream/85 backdrop-blur-[2px] border-y border-sand-border/80"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Reference-Style Header */}
        <div className="text-center max-w-2xl mx-auto mb-9 sm:mb-12">
          <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-gold-700">
            <Sparkles className="w-3.5 h-3.5 text-gold-600" aria-hidden="true" />
            <span>Dhavitara Heritage</span>
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-maroon-950 uppercase">
            Our Collections
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-ink-muted leading-relaxed">
            Discover versatile Karnataka collections that blend sacred
            tradition, heirloom quality, and timeless design.
          </p>
        </div>

        {/* Single Horizontal Scrollable Row across Mobile, Tablet & Desktop */}
        <div
          role="region"
          aria-label="Our Collections"
          className="flex flex-nowrap gap-3 sm:gap-5 lg:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth pb-3 -mb-3 px-0.5"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {collectionCards.map((card) => (
            <Link
              key={card.key}
              href={card.href}
              className="group relative shrink-0 snap-start w-[43%] sm:w-[31%] lg:w-[calc((100%-4.5rem)/4)] aspect-[4/5] rounded-2xl overflow-hidden border border-gold-300/70 hover:border-gold-500 bg-ivory shadow-[0_8px_22px_rgba(77,13,25,0.09)] hover:shadow-[0_14px_34px_rgba(77,13,25,0.18)] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              {card.image ? (
                <GalleryImage
                  src={card.image}
                  alt={card.alt}
                  title={card.title}
                  fill
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 32vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-cream via-ivory to-blush-50 flex flex-col items-center justify-center p-4 text-center">
                  <Sparkles className="w-6 h-6 text-gold-600/70 mb-2" aria-hidden="true" />
                  <span className="font-serif text-lg font-semibold text-maroon-900/80">
                    {card.title}
                  </span>
                </div>
              )}

              {/* Subtle bottom vignette for crisp pill contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-950/60 via-maroon-950/10 to-transparent pointer-events-none" />

              {/* Live Design Count Pill when products exist */}
              {card.count > 0 && (
                <span className="absolute top-2.5 right-2.5 z-10 px-2.5 py-0.5 rounded-full bg-ivory/92 backdrop-blur-xs border border-gold-300/70 text-[10px] sm:text-[11px] font-semibold text-maroon-900 shadow-xs">
                  {card.count} {card.count === 1 ? "Design" : "Designs"}
                </span>
              )}

              {/* Centered Frosted Pill Label at Bottom */}
              <div className="absolute inset-x-2.5 sm:inset-x-3.5 bottom-2.5 sm:bottom-3.5 z-10">
                <div className="w-full px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-maroon-950/80 group-hover:bg-maroon-900/95 backdrop-blur-md border border-gold-300/50 text-center transition-colors shadow-md">
                  <span className="block text-[11px] sm:text-sm font-semibold tracking-wide text-ivory leading-tight truncate">
                    {card.title}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
