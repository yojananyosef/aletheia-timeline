"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)]">
      <section data-aida="attention" className="flex-1 flex flex-col items-center justify-center w-full px-6 py-12 text-center">
        <div className="flex flex-col items-center gap-6 md:gap-8 max-w-[900px] w-full">
          <span className="inline-flex bg-[var(--accent-attention)] border-[3px] border-[var(--border-color)] shadow-[4px_4px_0_0_var(--border-color)] px-4 py-2 text-xs font-black tracking-[0.18em] uppercase">
            825 historias • Desde Adán hasta el cumplimiento futuro
          </span>

          <h1 className="flex flex-col items-center gap-1.5 font-black uppercase tracking-[-0.03em] leading-[0.85] text-[13vw] md:text-[8vw] lg:text-[6.5rem]">
            <span>LA HISTORIA</span>
            <span className="bg-[var(--accent-attention)] border-[3px] md:border-[4px] border-[var(--border-color)] shadow-[6px_6px_0_0_var(--border-color)] px-5 md:px-7 py-1.5 leading-none">BÍBLICA</span>
            <span>EN ORDEN</span>
          </h1>

          <p className="text-base md:text-lg leading-[1.6] max-w-[55ch] opacity-80">
            Elige una era y recorre cada evento con su fecha y versículo.
          </p>

          <Link href="/timeline" data-cta="primary" className="text-lg md:text-xl !px-10 !py-6 group">
            EXPLORAR ERAS <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>
    </div>
  );
}
