import { Suspense } from "react";
import GalleryClient from "@/components/GalleryClient";

function GallerySkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-28 rounded-3xl animate-shimmer border border-sand-border" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {[...Array(6)].map((_, idx) => (
          <div
            key={idx}
            className="h-96 rounded-2xl animate-shimmer border border-sand-border"
          />
        ))}
      </div>
    </div>
  );
}

export default function CollectionCatalogueView({
  eyebrow,
  title,
  description,
  notice = null,
  collections = [],
  items,
  categories,
  categoriesByCollection,
  lockedCollection = null,
}) {
  return (
    <div className="bg-transparent min-h-screen">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-ivory/60 via-ivory/45 to-ivory/70 border-b border-sand-border/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-gold-700">
            {eyebrow}
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-maroon-950 leading-tight">
            {title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-muted max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
          {notice && (
            <p className="mt-4 inline-block px-4 py-1.5 rounded-full bg-cream border border-gold-300/70 text-xs font-medium text-maroon-900">
              {notice}
            </p>
          )}
        </div>
      </section>

      {/* Gallery Content */}
      <section className="bg-ivory/75 backdrop-blur-[2px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Suspense fallback={<GallerySkeleton />}>
            <GalleryClient
              initialCollections={collections}
              initialItems={items}
              initialCategories={categories}
              categoriesByCollection={categoriesByCollection}
              lockedCollection={lockedCollection}
            />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
