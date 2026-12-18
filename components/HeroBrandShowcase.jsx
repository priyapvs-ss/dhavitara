import Link from "next/link";
import { ArrowRight, Flower2, Gem, Gift } from "lucide-react";

const BRAND_HIGHLIGHTS = [
  {
    key: "heritage",
    label: "Heritage",
    Icon: Gem,
  },
  {
    key: "handcrafted",
    label: "Handcrafted",
    Icon: Flower2,
  },
  {
    key: "gifts",
    label: "Special Gifts",
    Icon: Gift,
  },
];

export default function HeroBrandShowcase() {
  return (
    <div className="relative mx-auto w-full max-w-[440px] lg:max-w-none overflow-hidden rounded-3xl border border-gold-300/80 bg-gradient-to-b from-ivory via-cream to-cream-dark/70 p-4 sm:p-6 lg:p-8 shadow-[0_14px_40px_rgba(77,13,25,0.1)]">
      {/* Decorative Golden Arch & Botanical Motifs */}
      <svg
        viewBox="0 0 400 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        {/* Subtle Warm Radial Glow */}
        <defs>
          <radialGradient id="dhavitara-arch-glow" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#FAF6EE" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F5ECD8" stopOpacity="0.1" />
          </radialGradient>
        </defs>
        <rect width="400" height="320" fill="url(#dhavitara-arch-glow)" />

        {/* Temple-Inspired Scalloped Arch Border */}
        <path
          d="M 22 294 L 22 106 Q 22 72 52 64 Q 112 48 164 26 Q 200 10 236 26 Q 288 48 348 64 Q 378 72 378 106 L 378 294 Q 378 304 366 304 L 34 304 Q 22 304 22 294 Z"
          stroke="#C59B3B"
          strokeOpacity="0.48"
          strokeWidth="1.2"
          fill="rgba(255, 252, 245, 0.55)"
        />
        <path
          d="M 30 290 L 30 110 Q 30 82 58 74 Q 114 58 166 36 Q 200 22 234 36 Q 286 58 342 74 Q 370 82 370 110 L 370 290"
          stroke="#C59B3B"
          strokeOpacity="0.24"
          strokeWidth="0.9"
        />

        {/* Delicate Botanical Flourish - Left */}
        <g stroke="#C59B3B" strokeOpacity="0.38" strokeWidth="1.1">
          <path d="M 24 236 Q 42 200 34 158" />
          <ellipse cx="42" cy="212" rx="7" ry="3.2" transform="rotate(-35 42 212)" fill="#D9B86C" fillOpacity="0.22" />
          <ellipse cx="28" cy="192" rx="6.5" ry="3" transform="rotate(30 28 192)" fill="#D9B86C" fillOpacity="0.2" />
          <ellipse cx="44" cy="176" rx="6" ry="2.8" transform="rotate(-30 44 176)" fill="#D9B86C" fillOpacity="0.22" />
        </g>

        {/* Delicate Botanical Flourish - Right */}
        <g stroke="#C59B3B" strokeOpacity="0.38" strokeWidth="1.1">
          <path d="M 376 236 Q 358 200 366 158" />
          <ellipse cx="358" cy="212" rx="7" ry="3.2" transform="rotate(35 358 212)" fill="#D9B86C" fillOpacity="0.22" />
          <ellipse cx="372" cy="192" rx="6.5" ry="3" transform="rotate(-30 372 192)" fill="#D9B86C" fillOpacity="0.2" />
          <ellipse cx="356" cy="176" rx="6" ry="2.8" transform="rotate(30 356 176)" fill="#D9B86C" fillOpacity="0.22" />
        </g>
      </svg>

      {/* Main Centered Content */}
      <div className="relative z-10 flex flex-col items-center text-center pt-2 sm:pt-3">
        {/* Top Golden Lotus Crest */}
        <div
          aria-hidden="true"
          className="mb-2.5 sm:mb-3 flex items-center justify-center"
        >
          <svg
            width="42"
            height="26"
            viewBox="0 0 48 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M24 3C20.5 9.5 19.5 15.5 24 22C28.5 15.5 27.5 9.5 24 3Z"
              fill="#E5C882"
              stroke="#9E7422"
              strokeWidth="1.2"
            />
            <path
              d="M23.5 21.5C17 18.5 13 13 12 7.5C17.5 9 21 14 23.5 21.5Z"
              fill="#F1DBA4"
              stroke="#9E7422"
              strokeWidth="1.15"
            />
            <path
              d="M24.5 21.5C31 18.5 35 13 36 7.5C30.5 9 27 14 24.5 21.5Z"
              fill="#F1DBA4"
              stroke="#9E7422"
              strokeWidth="1.15"
            />
            <path
              d="M22.5 22.5C15 22.5 9 19 6 14C11.5 13.5 17 17 22.5 22.5Z"
              fill="#FAF0D7"
              stroke="#9E7422"
              strokeWidth="1.1"
            />
            <path
              d="M25.5 22.5C33 22.5 39 19 42 14C36.5 13.5 31 17 25.5 22.5Z"
              fill="#FAF0D7"
              stroke="#9E7422"
              strokeWidth="1.1"
            />
            <path
              d="M12 25.5H36"
              stroke="#B88B2E"
              strokeOpacity="0.65"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h2 className="font-serif text-[25px] sm:text-3xl lg:text-[34px] font-semibold tracking-tight leading-tight text-maroon-950">
          Tradition in Every Detail
        </h2>

        <p className="mt-2.5 sm:mt-3 max-w-[300px] sm:max-w-md text-[13px] sm:text-sm lg:text-[15px] leading-relaxed text-ink-muted">
          Discover timeless treasures, thoughtful gifts and authentic traditional
          delights, curated for your special moments.
        </p>

        <Link
          href="#collections"
          className="mt-4 sm:mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-maroon-800 hover:bg-maroon-900 px-6 py-2.5 sm:px-7 sm:py-3 text-xs sm:text-sm font-semibold text-ivory shadow-[0_8px_22px_rgba(92,16,29,0.28)] transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
        >
          <span>Explore Collections</span>
          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-300" aria-hidden="true" />
        </Link>

        {/* Three Core Highlights Bar */}
        <div className="mt-5 sm:mt-6 w-full rounded-2xl border border-gold-300/75 bg-ivory/90 backdrop-blur-xs shadow-xs grid grid-cols-3 divide-x divide-gold-300/60">
          {BRAND_HIGHLIGHTS.map(({ key, label, Icon }) => (
            <div
              key={key}
              className="flex flex-col items-center justify-center px-1.5 py-3 sm:px-3 sm:py-3.5 text-center"
            >
              <Icon
                className="w-5 h-5 sm:w-6 sm:h-6 text-maroon-800 stroke-[1.6]"
                aria-hidden="true"
              />
              <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-maroon-950 leading-tight">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
