import Image from "next/image";

export default function BrandLogo({ variant = "dark", showTagline = false }) {
  const isLight = variant === "light";

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 group min-w-0">
      {/* Dhavitara High-Resolution Transparent PNG Emblem */}
      <div
        className={`relative w-11 h-11 sm:w-14 sm:h-14 md:w-16 md:h-16 shrink-0 transition-transform duration-300 group-hover:scale-105 ${isLight
            ? "drop-shadow-[0_2px_10px_rgba(223,190,111,0.28)]"
            : "drop-shadow-[0_2px_8px_rgba(77,13,25,0.18)]"
          }`}
      >
        <Image
          src="/images/brand/Dhavitara_ Beauty of Tradition.png"
          alt="Dhavitara – Beauty of Tradition Logo"
          fill
          sizes="(max-width: 640px) 44px, (max-width: 768px) 56px, 64px"
          priority
          unoptimized
          className="object-contain"
        />
      </div>

      <div className="flex flex-col min-w-0">
        <span
          className={`font-serif text-lg sm:text-xl md:text-2xl font-semibold tracking-tight leading-none truncate ${isLight ? "text-ivory" : "text-maroon-900"
            }`}
        >
          Dhavitara
        </span>
        <span
          className={`text-[9px] sm:text-[10px] md:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] mt-1 font-medium truncate ${isLight ? "text-gold-300" : "text-gold-700"
            }`}
        >
          {showTagline ? "Beauty of Tradition " : "Beauty of Tradition"}
        </span>
      </div>
    </div>
  );
}
