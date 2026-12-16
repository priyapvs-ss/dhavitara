"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Award, ChevronLeft, ChevronRight } from "lucide-react";
import { MAIN_COLLECTION_KEYS } from "@/data/gallery";
import GalleryImage from "./GalleryImage";

const HERO_FALLBACK_SLIDE = {
  id: "hero-signature-thambulam",
  name: "Dhavitara Karnataka Signature Tambula",
  category: "Signature Thambulam",
  mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
  image: "/images/hero/hero-thambulam.jpg",
  alt: "Ornate Karnataka wedding Tambula brass platter with painted coconut, veelyada ele betel leaves, Mysore Mallige garlands, and lit brass Nanda Deepa",
};

const AUTO_SLIDE_INTERVAL_MS = 4500;

export default function HeroCarousel({ items = [] }) {
  const slides = useMemo(() => {
    const seen = new Set();
    const result = [];

    const pushSlide = (slide) => {
      const src = slide?.url || slide?.image || slide?.imageUrl;
      if (!src || seen.has(src)) return;
      seen.add(src);
      result.push({
        id: slide.id || src,
        name: slide.name || "Dhavitara Collection",
        category: slide.category || "Traditional Artistry",
        mainCollection: slide.mainCollection || MAIN_COLLECTION_KEYS.THAMBULAM,
        image: src,
        alt: slide.alt || slide.name || "Dhavitara collection showcase",
      });
    };

    // 1. Expand ALL photos from every admin-uploaded Cloudinary product so every angle rotates in the slider
    const uploadedProducts = items.filter((item) => item.source === "cloudinary");
    for (const product of uploadedProducts) {
      const productPhotos =
        Array.isArray(product.images) && product.images.length > 0
          ? product.images
          : [{ id: product.id, url: product.image, alt: product.alt }];

      productPhotos.forEach((photo, idx) => {
        pushSlide({
          id: `${product.id}-${photo.id || idx}`,
          name: product.name,
          category:
            productPhotos.length > 1
              ? `${product.category} (${idx + 1}/${productPhotos.length})`
              : product.category,
          mainCollection: product.mainCollection,
          url: photo.url,
          alt: photo.alt || product.alt,
        });
      });
    }

    // 2. Include signature hero Thambulam centerpiece
    pushSlide(HERO_FALLBACK_SLIDE);

    // 3. Interleave curated Thambulam and Antique Jewellery items so both collections always rotate
    const thambulamLocal = items.filter(
      (i) =>
        i.source !== "cloudinary" &&
        i.mainCollection === MAIN_COLLECTION_KEYS.THAMBULAM
    );
    const jewelleryLocal = items.filter(
      (i) =>
        i.source !== "cloudinary" &&
        i.mainCollection === MAIN_COLLECTION_KEYS.JEWELLERY
    );

    const maxLen = Math.max(thambulamLocal.length, jewelleryLocal.length);
    for (let i = 0; i < maxLen; i++) {
      if (jewelleryLocal[i]) pushSlide(jewelleryLocal[i]);
      if (thambulamLocal[i]) pushSlide(thambulamLocal[i]);
    }

    return result.length > 0 ? result : [HERO_FALLBACK_SLIDE];
  }, [items]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef(null);

  const safeIndex = activeIndex >= slides.length ? 0 : activeIndex;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(goNext, AUTO_SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slides.length, isPaused, goNext]);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    touchStartXRef.current = null;
    setIsPaused(false);

    if (startX === null || endX === null) return;
    const delta = endX - startX;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const activeSlide = slides[safeIndex];

  return (
    <div
      className="relative mx-auto max-w-sm sm:max-w-[390px] lg:max-w-[400px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Thambulam and Antique Jewellery slideshow"
    >
      {/* Decorative outer arch border (sm+ / desktop only; hidden on mobile) */}
      <div
        className="hidden sm:block absolute -inset-3 rounded-t-[130px] rounded-b-3xl border border-gold-300/60 pointer-events-none"
        aria-hidden="true"
      />

      {/* Slide Image Container: borderless rounded-3xl on mobile, heritage arch on sm+ */}
      <div
        className="relative aspect-[4/3] rounded-3xl sm:rounded-t-[120px] sm:rounded-b-2xl overflow-hidden sm:border-2 sm:border-gold-500/40 bg-cream shadow-[0_16px_40px_rgba(77,13,25,0.16)] sm:shadow-[0_20px_50px_rgba(77,13,25,0.14)] group"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                isActive
                  ? "opacity-100 scale-100 z-10"
                  : "opacity-0 scale-[1.03] z-0 pointer-events-none"
              }`}
            >
              <GalleryImage
                src={slide.image}
                alt={slide.alt}
                title={slide.name}
                fill
                priority={idx === 0}
                sizes="(max-width: 1024px) 100vw, 400px"
                className="object-cover"
              />
            </div>
          );
        })}

        {/* Bottom gradient veil (stronger on mobile for frosted title contrast) */}
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-maroon-950/70 via-maroon-950/10 to-transparent sm:from-maroon-950/35 sm:via-transparent pointer-events-none" />

        {/* Mobile-Only Sleek Frosted-Glass Caption Inside Photo */}
        <div className="sm:hidden absolute inset-x-3 bottom-3 z-20 px-3.5 py-2.5 rounded-2xl bg-maroon-950/55 backdrop-blur-md border border-gold-300/35 shadow-lg flex items-center justify-between gap-2.5 pointer-events-none">
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-gold-300 truncate">
              {activeSlide.mainCollection} • {activeSlide.category}
            </p>
            <p className="font-serif text-[16px] font-semibold text-ivory leading-tight truncate mt-0.5">
              {activeSlide.name}
            </p>
          </div>
          {slides.length > 1 && (
            <span className="shrink-0 px-2 py-0.5 rounded-full bg-ivory/10 border border-gold-300/30 text-[10px] font-semibold text-gold-200 tabular-nums">
              {safeIndex + 1}/{slides.length}
            </span>
          )}
        </div>

        {/* Collection Pill at Top Center (sm+ / desktop only) */}
        <div className="hidden sm:block absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <span className="inline-block px-3 py-0.5 rounded-full bg-ivory/90 backdrop-blur-xs border border-gold-300/70 text-[10px] font-semibold uppercase tracking-[0.16em] text-maroon-900 shadow-xs whitespace-nowrap">
            {activeSlide.mainCollection}
          </span>
        </div>

        {/* Previous / Next Controls & Dots on Image (sm+ / desktop only) */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-ivory/90 hover:bg-ivory text-maroon-900 border border-gold-300/80 items-center justify-center shadow-md opacity-75 group-hover:opacity-100 transition-all duration-200 hover:scale-105 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <ChevronLeft className="w-4.5 h-4.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-ivory/90 hover:bg-ivory text-maroon-900 border border-gold-300/80 items-center justify-center shadow-md opacity-75 group-hover:opacity-100 transition-all duration-200 hover:scale-105 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <ChevronRight className="w-4.5 h-4.5" aria-hidden="true" />
            </button>

            <div className="hidden sm:flex absolute bottom-6 right-3 z-20 items-center gap-1.5 px-2.5 py-1 rounded-full bg-maroon-950/65 backdrop-blur-xs border border-gold-300/30">
              {slides.length <= 7 ? (
                slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View slide ${idx + 1}: ${slide.name}`}
                    aria-current={idx === safeIndex ? "true" : undefined}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === safeIndex
                        ? "w-4 bg-gold-300"
                        : "w-1.5 bg-ivory/50 hover:bg-ivory/80"
                    }`}
                  />
                ))
              ) : (
                <span className="text-[10px] font-medium text-ivory tracking-wider">
                  {safeIndex + 1} / {slides.length}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {/* Minimal Dots Below Mobile Slide (sm:hidden, no white box or arrow bar) */}
      {slides.length > 1 && (
        <div className="sm:hidden mt-3 flex items-center justify-center gap-1.5">
          {slides.length <= 7 ? (
            slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View slide ${idx + 1}: ${slide.name}`}
                aria-current={idx === safeIndex ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === safeIndex
                    ? "w-5 bg-maroon-800"
                    : "w-1.5 bg-gold-400/70 hover:bg-maroon-700"
                }`}
              />
            ))
          ) : (
            <span className="text-[11px] font-semibold text-maroon-900 tracking-wide">
              {safeIndex + 1} / {slides.length}
            </span>
          )}
        </div>
      )}

      {/* Desktop / Tablet Floating Heritage Badge (hidden on mobile; preserved on sm+) */}
      <div className="hidden sm:flex items-center gap-3 sm:absolute sm:-bottom-5 sm:left-4 sm:right-auto z-20 bg-ivory/95 backdrop-blur-md px-4 py-3 rounded-2xl border border-gold-300/80 shadow-xl max-w-[265px]">
        <div className="w-10 h-10 rounded-full bg-blush-50 border border-blush-200 flex items-center justify-center text-maroon-800 shrink-0">
          <Award className="w-5 h-5 text-gold-600" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="font-serif text-base font-semibold text-maroon-900 leading-tight truncate">
            {activeSlide.name}
          </p>
          <p className="text-xs text-ink-muted truncate">
            {activeSlide.category} • {activeSlide.mainCollection}
          </p>
        </div>
      </div>
    </div>
  );
}
