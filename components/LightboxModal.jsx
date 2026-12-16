"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Sparkles,
  Images,
} from "lucide-react";
import GalleryImage from "./GalleryImage";
import { getWhatsAppUrl } from "@/config/site";

export default function LightboxModal({
  item,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}) {
  const [mounted, setMounted] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const touchStartXRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const photos = useMemo(() => {
    if (!item) return [];
    if (Array.isArray(item.images) && item.images.length > 0) {
      return item.images.map((p, idx) => ({
        id: p.id || p.publicId || `${item.id}-photo-${idx}`,
        url: p.url || p.imageUrl || p.image,
        alt: p.alt || `${item.name} — Photo ${idx + 1}`,
      }));
    }
    return [
      {
        id: item.id || item.image,
        url: item.image,
        alt: item.alt || item.name,
      },
    ];
  }, [item]);

  useEffect(() => {
    setActivePhotoIndex(0);
  }, [item?.id]);

  const safePhotoIndex =
    activePhotoIndex >= photos.length ? 0 : activePhotoIndex;
  const hasMultiplePhotos = photos.length > 1;
  const activePhoto = photos[safePhotoIndex] || photos[0];

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") {
        if (hasMultiplePhotos) {
          setActivePhotoIndex((prev) =>
            prev > 0 ? prev - 1 : photos.length - 1
          );
        } else if (hasPrev) {
          onPrev?.();
        }
      }
      if (e.key === "ArrowRight") {
        if (hasMultiplePhotos) {
          setActivePhotoIndex((prev) => (prev + 1) % photos.length);
        } else if (hasNext) {
          onNext?.();
        }
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    item,
    onClose,
    onPrev,
    onNext,
    hasPrev,
    hasNext,
    hasMultiplePhotos,
    photos.length,
  ]);

  if (!mounted || !item || !activePhoto) return null;

  const goPrevPhoto = () => {
    if (hasMultiplePhotos) {
      setActivePhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
    } else if (hasPrev) {
      onPrev?.();
    }
  };

  const goNextPhoto = () => {
    if (hasMultiplePhotos) {
      setActivePhotoIndex((prev) => (prev + 1) % photos.length);
    } else if (hasNext) {
      onNext?.();
    }
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    touchStartXRef.current = null;
    if (startX === null || endX === null) return;
    const delta = endX - startX;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNextPhoto();
      else goPrevPhoto();
    }
  };

  const showPrevArrow = hasMultiplePhotos || hasPrev;
  const showNextArrow = hasMultiplePhotos || hasNext;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-maroon-950/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-ivory rounded-2xl sm:rounded-3xl border border-gold-300/60 shadow-2xl overflow-y-auto lg:overflow-hidden flex flex-col lg:grid lg:grid-cols-12 max-h-[92dvh] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-ivory/95 hover:bg-cream text-maroon-900 border border-sand-border flex items-center justify-center shadow-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          aria-label="Close preview"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
        </button>

        {/* Image Stage & Product Angle Thumbnails */}
        <div className="lg:col-span-7 flex flex-col bg-cream shrink-0">
          <div
            className="relative aspect-[4/3] lg:flex-1 lg:aspect-auto lg:min-h-[380px] overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <GalleryImage
              key={activePhoto.id || activePhoto.url}
              src={activePhoto.url}
              alt={activePhoto.alt}
              title={item.name}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />

            {/* Multi-photo counter badge */}
            {hasMultiplePhotos && (
              <span className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-maroon-950/80 backdrop-blur-xs border border-gold-300/40 text-[11px] font-semibold text-ivory shadow-sm">
                <Images className="w-3.5 h-3.5 text-gold-300" aria-hidden="true" />
                <span>
                  Photo {safePhotoIndex + 1} of {photos.length}
                </span>
              </span>
            )}

            {/* Prev / Next Navigation Arrows */}
            {showPrevArrow && (
              <button
                type="button"
                onClick={goPrevPhoto}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-ivory/90 hover:bg-ivory text-maroon-900 border border-sand-border flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                aria-label={
                  hasMultiplePhotos ? "Previous product photo" : "Previous design"
                }
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
            {showNextArrow && (
              <button
                type="button"
                onClick={goNextPhoto}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-ivory/90 hover:bg-ivory text-maroon-900 border border-sand-border flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                aria-label={
                  hasMultiplePhotos ? "Next product photo" : "Next design"
                }
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Clickable Thumbnail Strip when product has multiple photos */}
          {hasMultiplePhotos && (
            <div
              className="flex items-center gap-2 p-2.5 sm:p-3 bg-cream-dark/55 border-t border-sand-border/80 overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label={`All photos of ${item.name}`}
            >
              {photos.map((photo, idx) => {
                const isSelected = idx === safePhotoIndex;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActivePhotoIndex(idx)}
                    aria-label={`View photo ${idx + 1} of ${item.name}`}
                    className={`relative w-14 h-11 sm:w-16 sm:h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      isSelected
                        ? "border-maroon-800 ring-2 ring-gold-500/40 scale-[1.03]"
                        : "border-sand-border opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={photo.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-5 p-5 sm:p-8 flex flex-col justify-between lg:overflow-y-auto bg-ivory">
          <div>
            <div className="flex flex-wrap items-center gap-2 pr-8">
              {item.mainCollection && (
                <span className="inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.16em] text-maroon-900 bg-cream border border-sand-border px-2.5 py-1 rounded-full">
                  {item.mainCollection}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-700 bg-gold-50 border border-gold-300/60 px-3 py-1 rounded-full">
                <Sparkles className="w-3 h-3 text-gold-600" aria-hidden="true" />
                {item.category}
              </span>
              {item.clothType && item.clothType !== item.category && (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-maroon-900 bg-cream border border-sand-border px-2.5 py-1 rounded-full">
                  Cloth: {item.clothType}
                </span>
              )}
              {item.tag && (
                <span className="text-[11px] font-medium text-maroon-800 bg-blush-50 border border-blush-200 px-2.5 py-1 rounded-full">
                  {item.tag}
                </span>
              )}
            </div>

            <h2
              id="lightbox-title"
              className="mt-4 font-serif text-2xl sm:text-3xl font-semibold text-maroon-900 leading-tight"
            >
              {item.name}
            </h2>

            <div className="mt-3">
              {item.price ? (
                <span className="inline-block font-serif text-xl font-semibold text-gold-700">
                  {item.price}
                </span>
              ) : (
                <span className="inline-block text-sm font-medium text-ink-muted">
                  Custom pricing available on request
                </span>
              )}
            </div>

            <div className="my-5 gold-divider" />

            <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed">
              {item.description}
            </p>

            <div className="mt-5 p-3.5 rounded-2xl bg-cream border border-sand-border/80 text-xs text-ink-muted space-y-1">
              <p className="font-semibold text-maroon-900">
                {item.mainCollection === "Antique Jewellery"
                  ? "Crafted Heritage Detail & Bridal Styling"
                  : "Available for Customisation & Bulk Orders"}
              </p>
              <p>
                {item.isSample
                  ? "Sample display reference image. Enquire on WhatsApp for available designs, stone options, and custom bridal sets."
                  : item.mainCollection === "Antique Jewellery"
                    ? "Enquire on WhatsApp for exact weight, finish details, stone customization, and bridal set availability."
                    : "Colors, floral accents, and tray finishes can be tailored to match your wedding or ceremony theme."}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-sand-border/70 space-y-2.5">
            <a
              href={getWhatsAppUrl(item.name, item.mainCollection)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-maroon-800 hover:bg-maroon-900 text-ivory text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <MessageCircle className="w-4 h-4 text-gold-300" aria-hidden="true" />
              <span>Enquire About This Design on WhatsApp</span>
            </a>

            {(hasPrev || hasNext) && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={onPrev}
                  className="inline-flex items-center gap-1 text-xs font-medium text-maroon-800 hover:text-maroon-950 disabled:opacity-35 cursor-pointer disabled:cursor-default"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous Product</span>
                </button>
                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={onNext}
                  className="inline-flex items-center gap-1 text-xs font-medium text-maroon-800 hover:text-maroon-950 disabled:opacity-35 cursor-pointer disabled:cursor-default"
                >
                  <span>Next Product</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
