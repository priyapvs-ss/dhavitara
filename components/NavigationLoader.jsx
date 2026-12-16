"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

const SAFETY_TIMEOUT_MS = 10000;

export default function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() || "";
  const currentRouteKey = `${pathname}${searchKey ? `?${searchKey}` : ""}`;

  const [isNavigating, setIsNavigating] = useState(false);
  const timeoutRef = useRef(null);

  const clearSafetyTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  // Hide loader as soon as Next.js finishes committing the new route/search
  useEffect(() => {
    clearSafetyTimer();
    setIsNavigating(false);
  }, [currentRouteKey]);

  // Listen for internal Next.js link clicks across mobile, tablet, and desktop
  useEffect(() => {
    const handleDocumentClick = (e) => {
      if (e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const anchor = e.target?.closest?.("a[href]");
      if (!anchor) return;

      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;
      if (
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let targetUrl;
      try {
        targetUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      // Only show loader for same-origin navigations
      if (targetUrl.origin !== window.location.origin) return;

      const nextPath = targetUrl.pathname;
      const nextSearch = targetUrl.search || "";
      const currentPath = window.location.pathname;
      const currentSearch = window.location.search || "";

      // Ignore pure hash jumps on the exact same page (e.g., /#about-us when already on /)
      if (nextPath === currentPath && nextSearch === currentSearch) {
        return;
      }

      setIsNavigating(true);
      clearSafetyTimer();
      timeoutRef.current = setTimeout(() => {
        setIsNavigating(false);
      }, SAFETY_TIMEOUT_MS);
    };

    const handlePopState = () => {
      clearSafetyTimer();
      setIsNavigating(false);
    };

    document.addEventListener("click", handleDocumentClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      window.removeEventListener("popstate", handlePopState);
      clearSafetyTimer();
    };
  }, []);

  if (!isNavigating) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="fixed inset-0 z-[60] pointer-events-auto flex items-center justify-center bg-ivory/55 backdrop-blur-[2px]"
    >
      {/* Top Antique-Gold & Maroon Progress Bar */}
      <div className="fixed top-0 inset-x-0 h-1 bg-cream-dark overflow-hidden">
        <div className="h-full w-2/3 bg-gradient-to-r from-gold-500 via-maroon-800 to-gold-500 animate-pulse rounded-r-full" />
      </div>

      {/* Centered Responsive Loader Card (clear on mobile & desktop) */}
      <div className="mx-4 px-6 py-4 rounded-2xl bg-ivory/95 border border-gold-300/80 shadow-[0_16px_40px_rgba(77,13,25,0.14)] flex items-center gap-3.5 animate-fade-up">
        <div className="w-10 h-10 rounded-full bg-blush-50 border border-gold-300/80 flex items-center justify-center text-maroon-800 shrink-0">
          <Loader2 className="w-5 h-5 animate-spin text-gold-700" aria-hidden="true" />
        </div>
        <div>
          <p className="font-serif text-lg font-semibold text-maroon-950 leading-tight">
            Dhavitara
          </p>
          <p className="text-xs text-ink-muted">Loading collection...</p>
        </div>
      </div>
    </div>
  );
}
