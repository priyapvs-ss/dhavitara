import { Sparkles, HeartHandshake, Palette, Gem } from "lucide-react";

const pillars = [
  {
    icon: Sparkles,
    title: "Handcrafted Artisanal Quality",
    description:
      "Every Tambula coconut motif, Mysore Silk fold, and antique Nakshi carving is crafted with meticulous attention for a refined, enduring finish.",
  },
  {
    icon: HeartHandshake,
    title: "Authentic Karnataka Heritage",
    description:
      "Rooted in Old Mysore, Bengaluru, Hubballi-Dharwad, and Coastal Karnataka customs — honouring arishina-kumkuma, veelyada ele, Bagina, and temple lore.",
  },
  {
    icon: Gem,
    title: "Heirloom Temple & Kemp Craft",
    description:
      "From Ashtalakshmi Kasu harams and cabochon Kemp chokers to bridal Netti Chutti sets, each piece celebrates classic antique gold finishes.",
  },
  {
    icon: Palette,
    title: "Customised Bridal & Bulk Styling",
    description:
      "Coordinate your Mysore Silk or Ilkal wedding saree with matching Tambula trays, bridal jewellery ensembles, and timely guest gift delivery.",
  },
];

export default function WhyChooseUs() {
  return (
    <section
      id="about-us"
      className="py-16 sm:py-24 bg-ivory/80 backdrop-blur-[2px] relative overflow-hidden"
    >
      <div id="why-choose-us" className="sr-only" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-700">
            About Us · The Dhavitara Promise
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-maroon-950">
            Beauty of Tradition, Crafted With Devotion
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
            Blending timeless Karnataka palace &amp; temple aesthetics with modern
            presentation across both sacred Thambulam artistry and Antique
            Jewellery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="group p-6 sm:p-7 rounded-2xl bg-gradient-to-b from-cream/70 to-ivory border border-sand-border hover:border-gold-300 shadow-[0_4px_20px_rgba(77,13,25,0.03)] hover:shadow-[0_12px_30px_rgba(77,13,25,0.08)] transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-blush-50 border border-blush-200 flex items-center justify-center text-maroon-800 group-hover:bg-maroon-800 group-hover:text-gold-300 group-hover:border-maroon-800 transition-colors duration-300 mb-5">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-maroon-900 leading-snug">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
