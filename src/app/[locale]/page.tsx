"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/i18n/context";
import LanguageSwitcher from "@/i18n/LanguageSwitcher";

export default function Home() {
  const { t, locale } = useTranslation();
  return (
    <div className="min-h-dvh flex flex-col bg-(--bg-canvas)">
      <div className="absolute top-4 right-4 z-10">
        <LanguageSwitcher />
      </div>
      <section data-aida="attention" className="flex-1 flex flex-col items-center justify-center w-full px-6 py-12 text-center">
        <div className="flex flex-col items-center gap-6 md:gap-8 max-w-[900px] w-full">
          <span className="text-[11px] md:text-xs font-black uppercase tracking-[0.32em] opacity-60">
            Aletheia <span className="text-intent-attention">Timeline</span>
          </span>

          <span className="inline-flex bg-(--accent-attention) border-structure border-(--border-color) shadow-[4px_4px_0_0_var(--border-color)] px-4 py-2 text-xs font-black tracking-[0.18em] uppercase">
            {t("home.badge")}
          </span>

          <h1 className="flex flex-col items-center gap-1.5 font-black uppercase tracking-[-0.03em] leading-[0.85] text-[13vw] md:text-[8vw] lg:text-[6.5rem]">
            <span>{t("home.titleLine1")}</span>
            <span className="bg-(--accent-attention) border-structure md:border-4 border-(--border-color) shadow-[6px_6px_0_0_var(--border-color)] px-5 md:px-7 py-1.5 leading-none">{t("home.titleLine2")}</span>
            <span>{t("home.titleLine3")}</span>
          </h1>

          <p className="text-base md:text-lg leading-[1.6] max-w-[55ch] opacity-80">
            {t("home.description")}
          </p>

          <Link href={`/${locale}/timeline`} data-cta="primary" className="text-lg md:text-xl px-10! py-6! group">
            {t("home.cta")} <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>
    </div>
  );
}
