import Link from "next/link";
import { MessageCircle, ArrowRight } from "lucide-react";
import { getWhatsAppUrl } from "@/config/site";

export default function WhatsAppCTA() {
  return (
    <section className="py-16 sm:py-20 bg-cream/75 backdrop-blur-[2px] border-t border-sand-border/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-br from-maroon-900 via-maroon-950 to-maroon-900 p-8 sm:p-12 lg:p-14 text-center overflow-hidden border border-gold-500/40 shadow-[0_24px_60px_rgba(58,9,18,0.22)]">
          {/* Decorative corner glows */}
          <div
            className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-gold-500/15 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-blush-200/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.24em] text-gold-300">
              Custom Consultations &amp; Bookings
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-ivory leading-tight">
              Planning an Upcoming Wedding or Auspicious Ceremony?
            </h2>
            <p className="text-sm sm:text-base text-cream/80 leading-relaxed">
              Share your event date, guest count, or jewellery styling needs
              directly on WhatsApp. We will guide you through bespoke Karnataka
              Tambula sets, Antique Jewellery pieces, and pricing tailored to
              your celebration.
            </p>

            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-gold-500 hover:bg-gold-300 text-maroon-950 text-sm sm:text-base font-semibold shadow-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ivory"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Chat on WhatsApp Now</span>
              </a>

              <Link
                href="/gallery"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-maroon-800/60 hover:bg-maroon-800 text-ivory border border-gold-300/40 text-sm sm:text-base font-medium transition-all duration-200"
              >
                <span>Browse All Designs</span>
                <ArrowRight className="w-4 h-4 text-gold-300" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
