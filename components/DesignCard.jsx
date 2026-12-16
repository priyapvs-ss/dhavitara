"use client";

import { Eye, Images, MessageCircle } from "lucide-react";
import GalleryImage from "./GalleryImage";
import { getWhatsAppUrl } from "@/config/site";

export default function DesignCard({ item, onPreview, priority = false }) {
  const badgeText = item.tag || (item.isSample ? "Sample Display" : null);
  const photoCount = Array.isArray(item.images) ? item.images.length : 1;

  return (
    <article className="group flex flex-col bg-ivory rounded-xl sm:rounded-2xl border border-sand-border/90 overflow-hidden shadow-[0_6px_24px_rgba(77,13,25,0.04)] hover:shadow-[0_16px_40px_rgba(77,13,25,0.1)] hover:border-gold-300 transition-all duration-300">
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-cream overflow-hidden">
        <button
          type="button"
          onClick={() => onPreview?.(item)}
          className="relative block w-full h-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-500 cursor-pointer"
          aria-label={`Preview ${item.name}`}
        >
          <GalleryImage
            src={item.image}
            alt={item.alt || item.name}
            title={item.name}
            fill
            priority={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-maroon-950/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </button>

        {/* Top Left Tag */}
        {badgeText && (
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 z-20 max-w-[62%] truncate px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-ivory/92 backdrop-blur-xs border border-gold-300/70 text-[9px] sm:text-[11px] font-semibold tracking-wider uppercase text-maroon-900 shadow-xs">
            {badgeText}
          </span>
        )}

        {/* Top Right Multi-Photo Indicator */}
        {photoCount > 1 && (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-maroon-950/80 backdrop-blur-xs border border-gold-300/40 text-[9px] sm:text-[11px] font-medium text-ivory shadow-xs pointer-events-none">
            <Images className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gold-300" aria-hidden="true" />
            <span className="sm:hidden">{photoCount}</span>
            <span className="hidden sm:inline">{photoCount} Photos</span>
          </span>
        )}

        {/* Quick View Pill */}
        <button
          type="button"
          onClick={() => onPreview?.(item)}
          className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 z-20 inline-flex items-center gap-1 sm:gap-1.5 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full bg-ivory/95 hover:bg-ivory text-maroon-900 text-[10px] sm:text-xs font-medium shadow-md opacity-95 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          aria-label={`Open full preview of ${item.name}`}
        >
          <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gold-600" aria-hidden="true" />
          <span>Preview</span>
        </button>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-3 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-3">
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 min-w-0">
            <span className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] sm:tracking-[0.16em] text-gold-700 truncate">
              {item.category}
            </span>
            {item.clothType && item.clothType !== item.category && (
              <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded-full bg-cream text-maroon-900 border border-sand-border">
                {item.clothType}
              </span>
            )}
          </div>
          {item.price ? (
            <span className="self-start shrink-0 text-[10px] sm:text-xs font-semibold px-2 sm:px-2.5 py-0.5 rounded-full bg-gold-50 text-maroon-900 border border-gold-300/60">
              {item.price}
            </span>
          ) : (
            <span className="self-start shrink-0 text-[10px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-0.5 rounded-full bg-cream text-ink-muted border border-sand-border">
              Price on Request
            </span>
          )}
        </div>

        <h3 className="mt-1.5 sm:mt-2 font-serif text-[15px] sm:text-[22px] font-semibold text-maroon-900 leading-snug group-hover:text-maroon-700 transition-colors line-clamp-2 sm:line-clamp-none">
          {item.name}
        </h3>

        <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-ink-muted leading-snug sm:leading-relaxed line-clamp-2 flex-1">
          {item.description}
        </p>

        {/* Actions */}
        <div className="mt-3 pt-2.5 sm:mt-5 sm:pt-4 border-t border-sand-border/70 flex items-center gap-2.5">
          <a
            href={getWhatsAppUrl(item.name, item.mainCollection)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-xl bg-maroon-800 hover:bg-maroon-900 text-ivory text-[11px] sm:text-sm font-medium whitespace-nowrap transition-all duration-200 shadow-xs hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-300 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Enquire Now</span>
            <span className="hidden sm:inline">Enquire on WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
