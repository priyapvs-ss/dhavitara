import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import HeroCarousel from "./HeroCarousel";

export default function HeroSection({ items = [] }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-transparent via-transparent to-ivory/35">
      <div className="relative max-w-6xl mx-auto px-4 sm:px-8 lg:px-14 pt-4 pb-10 sm:pt-10 sm:pb-20 lg:pt-12 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-ivory/95 border border-gold-300/80 shadow-xs text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.18em] text-maroon-800 max-w-full">
              <Sparkles className="w-3.5 h-3.5 text-gold-600 shrink-0" aria-hidden="true" />
              <span className="truncate sm:whitespace-normal">
                Karnataka Thambulam &amp; Antique Jewellery
              </span>
            </div>

            <h1 className="font-serif text-[32px] leading-[1.12] sm:text-5xl lg:text-[50px] font-semibold text-maroon-950 sm:leading-[1.1] tracking-tight">
              Beautiful Thambulam Decorations for Your Special Moments
            </h1>

            <p className="text-[15px] sm:text-[17px] text-ink-muted leading-relaxed max-w-xl lg:max-w-lg">
              Welcome to{" "}
              <strong className="font-semibold text-maroon-900">
                Dhavitara – Beauty of Tradition
              </strong>
              . We handcraft auspicious Karnataka Tambula &amp; Bagina trays
              alongside curated Temple, Kemp, Lakshmi, and Antique Gold Jewellery
              woven with timeless Kannada heritage.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="grid grid-cols-1 min-[370px]:grid-cols-2 sm:flex sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3.5 pt-1 sm:pt-2">
              <Link
                href="/thambulam"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:px-6 sm:py-4 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-xs sm:text-base font-semibold shadow-[0_10px_28px_rgba(107,20,36,0.24)] hover:shadow-[0_14px_34px_rgba(107,20,36,0.34)] transition-all duration-300 group focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <span>Explore Thambulam</span>
                <ArrowRight
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-300 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/jewellery"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:px-6 sm:py-4 rounded-full bg-ivory/95 hover:bg-cream text-maroon-900 border border-gold-500/60 hover:border-gold-600 text-xs sm:text-base font-semibold shadow-xs transition-all duration-300 group focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <span>Antique Jewellery</span>
                <ArrowRight
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-700 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* Trust Highlights */}
            <div className="pt-4 grid grid-cols-3 gap-2.5 sm:gap-4 border-t border-sand-border/80 max-w-lg">
              <div>
                <p className="font-serif text-xl sm:text-3xl font-semibold text-maroon-900">
                  100%
                </p>
                <p className="text-[11px] sm:text-xs text-ink-muted mt-0.5 leading-snug">
                  Handcrafted Detail
                </p>
              </div>
              <div>
                <p className="font-serif text-xl sm:text-3xl font-semibold text-maroon-900">
                  15+
                </p>
                <p className="text-[11px] sm:text-xs text-ink-muted mt-0.5 leading-snug">
                  Curated Categories
                </p>
              </div>
              <div>
                <p className="font-serif text-xl sm:text-3xl font-semibold text-maroon-900">
                  Bridal
                </p>
                <p className="text-[11px] sm:text-xs text-ink-muted mt-0.5 leading-snug">
                  Thambulam &amp; Jewellery
                </p>
              </div>
            </div>
          </div>

          {/* Right Imagery Column — Dynamic Hero Carousel */}
          <div className="lg:col-span-6 relative lg:mt-8">
            <HeroCarousel items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}
