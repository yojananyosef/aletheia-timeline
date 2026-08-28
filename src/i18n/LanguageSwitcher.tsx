"use client";

import { useTranslation } from "./context";
import type { Locale } from "./config";

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useTranslation();

  const isEs = locale === "es";

  return (
    <div
      role="group"
      aria-label={t("language.label")}
      className={`inline-flex items-center border-2 border-black bg-white shadow-hard overflow-hidden ${className}`}
    >
      <button
        onClick={() => setLocale("es" as Locale)}
        aria-pressed={isEs}
        aria-label={t("language.switchToSpanish")}
        title={t("language.switchToSpanish")}
        className={`px-3 py-1.5 text-xs font-black tracking-widest transition-colors min-h-[36px] min-w-[44px] ${
          isEs ? "bg-black text-white" : "bg-white text-black hover:bg-stone-100"
        }`}
      >
        {t("language.spanish")}
      </button>
      <div className="w-px self-stretch bg-black" aria-hidden="true" />
      <button
        onClick={() => setLocale("en" as Locale)}
        aria-pressed={!isEs}
        aria-label={t("language.switchToEnglish")}
        title={t("language.switchToEnglish")}
        className={`px-3 py-1.5 text-xs font-black tracking-widest transition-colors min-h-[36px] min-w-[44px] ${
          !isEs ? "bg-black text-white" : "bg-white text-black hover:bg-stone-100"
        }`}
      >
        {t("language.english")}
      </button>
    </div>
  );
}
