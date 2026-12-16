import Image from "next/image";

export default function BrandLogo({ variant = "dark", showTagline = false }) {
  const isLight = variant === "light";

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3.5 group min-w-0">
      {/* Dhavitara High-Resolution Transparent PNG Emblem */}
      <div
        className={`relative w-14 h-14 sm:w-16 sm:h-16 md:w-[68px] md:h-[68px] shrink-0 transition-transform duration-300 group-hover:scale-105 ${isLight
            ? "drop-shadow-[0_2px_10px_rgba(223,190,111,0.28)]"
            : "drop-shadow-[0_2px_8px_rgba(77,13,25,0.18)]"
          }`}
      >
        <Image
          src="/images/brand/Dhavitara_ Beauty of Tradition.png"
          alt="Dhavitara – Beauty of Tradition Logo"
          fill
          sizes="(max-width: 640px) 56px, (max-width: 768px) 64px, 68px"
          priority
          unoptimized
          className="object-contain"
        />
      </div>

      <div className="flex flex-col min-w-0">
        <span
          className={`font-serif text-[26px] sm:text-[28px] md:text-[32px] font-semibold tracking-tight leading-none truncate ${isLight ? "text-ivory" : "text-maroon-900"
            }`}
        >
          Dhavitara
        </span>
        <span
          className={`text-[9.5px] sm:text-[10.5px] md:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] mt-1 font-medium truncate ${isLight ? "text-gold-300" : "text-gold-700"
            }`}
        >
          {showTagline ? "Beauty of Tradition " : "Beauty of Tradition"}
        </span>
      </div>
    </div>
  );
}
