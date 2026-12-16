import { Sparkles } from "lucide-react";
import HeroCarousel from "./HeroCarousel";

export default function HeroSection({ items = [] }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-transparent via-transparent to-ivory/35">
      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 lg:px-14 pt-7 pb-10 sm:pt-10 sm:pb-20 lg:pt-12 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 lg:gap-10 items-center">
          {/* Left Content Column (uncrowded centered editorial layout on <lg; original left-aligned on lg+) */}
          <div className="lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left space-y-3.5 sm:space-y-5 lg:space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-ivory/95 border border-gold-300/80 shadow-xs text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-maroon-800 max-w-full">
              <Sparkles className="w-3.5 h-3.5 text-gold-600 shrink-0" aria-hidden="true" />
              <span className="lg:hidden">Karnataka Heritage Craft</span>
              <span className="hidden lg:inline">
                Karnataka Thambulam &amp; Antique Jewellery
              </span>
            </div>

            <h1 className="font-serif text-[27px] leading-[1.15] sm:text-4xl lg:text-[50px] font-semibold text-maroon-950 lg:leading-[1.1] tracking-tight max-w-[310px] sm:max-w-lg lg:max-w-none">
              <span className="lg:hidden">
                Timeless Craft for Your
                <br />
                Special Moments
              </span>
              <span className="hidden lg:inline">
                Beautiful Thambulam Decorations for Your Special Moments
              </span>
            </h1>

            <p className="text-[13.5px] sm:text-base lg:text-[17px] text-ink-muted leading-relaxed max-w-[320px] sm:max-w-xl lg:max-w-lg">
              <span className="lg:hidden">
                Handcrafted Thambulam trays, Antique Jewellery, Mysore Silk
                Sarees &amp; Festive Kurta Sets.
              </span>
              <span className="hidden lg:inline">
                Welcome to{" "}
                <strong className="font-semibold text-maroon-900">
                  Dhavitara – Beauty of Tradition
                </strong>
                . We handcraft auspicious Karnataka Tambula &amp; Bagina trays
                alongside curated Temple, Kemp, Lakshmi, and Antique Gold Jewellery
                woven with timeless Kannada heritage.
              </span>
            </p>

            {/* Trust Highlights */}
            <div className="pt-4 grid grid-cols-3 gap-3 sm:gap-4 border-t border-gold-300/60 lg:border-sand-border/80 w-full max-w-[320px] sm:max-w-lg">
              <div>
                <p className="font-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-maroon-900">
                  100%
                </p>
                <p className="text-[11px] sm:text-xs text-ink-muted mt-0.5 leading-snug">
                  <span className="lg:hidden">Handcrafted</span>
                  <span className="hidden lg:inline">Handcrafted Detail</span>
                </p>
              </div>
              <div>
                <p className="font-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-maroon-900">
                  <span className="lg:hidden">4+</span>
                  <span className="hidden lg:inline">15+</span>
                </p>
                <p className="text-[11px] sm:text-xs text-ink-muted mt-0.5 leading-snug">
                  <span className="lg:hidden">Collections</span>
                  <span className="hidden lg:inline">Curated Categories</span>
                </p>
              </div>
              <div>
                <p className="font-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-maroon-900">
                  <span className="lg:hidden">Bespoke</span>
                  <span className="hidden lg:inline">Bridal</span>
                </p>
                <p className="text-[11px] sm:text-xs text-ink-muted mt-0.5 leading-snug">
                  <span className="lg:hidden">Bridal Craft</span>
                  <span className="hidden lg:inline">Thambulam &amp; Jewellery</span>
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
