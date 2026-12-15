"use client";

import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/config/site";

export default function FloatingWhatsApp() {
  return (
    <div className="fixed bottom-4 right-4 sm:bottom-7 sm:right-7 z-40 group">
      {/* Subtle tooltip on desktop hover */}
      <span
        className="pointer-events-none hidden sm:block absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-maroon-950 text-ivory text-xs font-medium shadow-lg opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 border border-gold-500/30"
        aria-hidden="true"
      >
        Chat with Dhavitara
      </span>

      <a
        href={getWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Dhavitara on WhatsApp"
        className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#1E8E5A] hover:bg-[#17784B] text-white shadow-[0_10px_28px_rgba(30,142,90,0.38)] hover:shadow-[0_14px_34px_rgba(30,142,90,0.5)] transition-all duration-300 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2"
      >
        <span
          className="absolute inset-0 rounded-full bg-[#1E8E5A]/40 animate-ping"
          style={{ animationDuration: "2.8s" }}
          aria-hidden="true"
        />
        <MessageCircle className="relative w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
      </a>
    </div>
  );
}
