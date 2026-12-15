"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * Optimized Next.js Image wrapper with:
 * 1) Shimmer skeleton loading animation
 * 2) Graceful fallback display if an image fails to load or is missing
 */
export default function GalleryImage({
  src,
  alt,
  title,
  fill = false,
  width,
  height,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  priority = false,
  className = "",
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-cream via-gold-50 to-blush-50 text-center p-6 border border-sand-border/60 ${
          fill ? "absolute inset-0 w-full h-full" : "w-full h-full min-h-[240px]"
        }`}
        role="img"
        aria-label={alt || title || "Thambulam decoration preview unavailable"}
      >
        <div className="w-12 h-12 rounded-full bg-ivory border border-gold-300/60 flex items-center justify-center text-gold-600 mb-3 shadow-xs">
          <svg
            viewBox="0 0 36 36"
            fill="none"
            className="w-6 h-6"
            aria-hidden="true"
          >
            <path
              d="M18 7C20.2 11.2 21 14.5 18 20.5C15 14.5 15.8 11.2 18 7Z"
              fill="currentColor"
              fillOpacity="0.85"
            />
            <path
              d="M18 20.5C13.4 19.2 10.6 16.5 9.8 12C13.4 12.6 16.2 15.2 18 20.5Z"
              fill="currentColor"
              fillOpacity="0.65"
            />
            <path
              d="M18 20.5C22.6 19.2 25.4 16.5 26.2 12C22.6 12.6 19.8 15.2 18 20.5Z"
              fill="currentColor"
              fillOpacity="0.65"
            />
            <path
              d="M10 23.5C12.8 25.5 15.4 26.2 18 26.2C20.6 26.2 23.2 25.5 26 23.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <p className="font-serif text-base font-semibold text-maroon-900 line-clamp-1">
          {title || "Decor Gallery Design"}
        </p>
        <p className="text-xs text-ink-muted mt-1">
          Preview image currently unavailable
        </p>
      </div>
    );
  }

  return (
    <>
      {!isLoaded && (
        <div
          className="absolute inset-0 animate-shimmer z-10"
          aria-hidden="true"
        />
      )}
      <Image
        src={src}
        alt={alt}
        fill={fill}
        width={!fill ? width : undefined}
        height={!fill ? height : undefined}
        sizes={sizes}
        priority={priority}
        onLoad={() => setIsLoaded(true)}
        onError={() => {
          setIsLoaded(true);
          setHasError(true);
        }}
        className={`transition-opacity duration-500 ${
          isLoaded ? "opacity-100" : "opacity-0"
        } ${className}`}
      />
    </>
  );
}
