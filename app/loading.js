import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
      className="min-h-[65vh] flex flex-col items-center justify-center px-4 py-16"
    >
      <div className="px-6 py-5 rounded-3xl bg-ivory/90 border border-gold-300/70 shadow-lg flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-full bg-blush-50 border border-gold-300/80 flex items-center justify-center text-maroon-800 shrink-0">
          <Loader2 className="w-5 h-5 animate-spin text-gold-700" aria-hidden="true" />
        </div>
        <div>
          <p className="font-serif text-xl font-semibold text-maroon-950 leading-tight">
            Dhavitara
          </p>
          <p className="text-xs text-ink-muted">
            Loading traditional collections...
          </p>
        </div>
      </div>
    </div>
  );
}
