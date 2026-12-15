import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-transparent px-4 py-20">
      <div className="max-w-lg w-full text-center bg-cream/90 border border-sand-border rounded-3xl p-8 sm:p-12 shadow-sm">
        <div className="w-14 h-14 mx-auto rounded-full bg-blush-50 border border-gold-300/70 flex items-center justify-center text-gold-600 mb-5">
          <Sparkles className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-700">
          Page Not Found
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-maroon-950">
          We Couldn&apos;t Find That Page
        </h1>
        <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
          The page you&apos;re looking for may have moved. Explore our curated
          Thambulam collections or return to the homepage.
        </p>
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-gold-300" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/gallery"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-full bg-ivory hover:bg-gold-50 text-maroon-900 border border-gold-500/60 text-sm font-semibold transition-colors"
          >
            Explore Gallery
          </Link>
        </div>
      </div>
    </section>
  );
}
