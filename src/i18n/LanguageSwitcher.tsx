"use client";

import { useTranslation } from "./context";
import type { Locale } from "./config";
import { useRouter, usePathname } from "next/navigation";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();

  const isEs = locale === "es";

  const handleSwitch = (newLocale: Locale) => {
    setLocale(newLocale);
    // Actualiza URL a /{locale}/... si estamos en ruta con locale
    try {
      const current = pathname || "/";
      // Si pathname ya tiene locale prefix, reemplaza
      if (current.startsWith("/es") || current.startsWith("/en")) {
        const rest = current.replace(/^\/(es|en)(\/|$)/, "/");
        // rest es "/..." o "/" ; construir nuevo path
        const newPath = `/${newLocale}${rest === "/" ? "" : rest}`;
        // Evita push si ya estamos en ese locale
        if (!current.startsWith(`/${newLocale}`)) {
          router.push(newPath || `/${newLocale}`);
        }
      } else {
        // Fallback: si estamos en ruta sin locale (ej. / o /timeline legacy), prepend
        if (current === "/" || current === "") {
          router.push(`/${newLocale}`);
        } else {
          router.push(`/${newLocale}${current}`);
        }
      }
    } catch {
      // fallback solo cambia locale sin navegación
    }
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div
        role="group"
        aria-label={t("language.label")}
        className={`inline-flex items-center border-2 border-black bg-white shadow-hard overflow-hidden ${className}`}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => handleSwitch("es" as Locale)}
              aria-pressed={isEs}
              aria-label={t("language.switchToSpanish")}
              className={`px-3 py-1.5 text-xs font-black tracking-widest transition-colors min-h-[36px] min-w-[44px] ${
                isEs ? "bg-black text-white" : "bg-white text-black hover:bg-stone-100"
              }`}
            >
              {t("language.spanish")}
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="bg-black text-white border-black">
            {t("language.switchToSpanish")}
          </TooltipContent>
        </Tooltip>
        <div className="w-px self-stretch bg-black" aria-hidden="true" />
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => handleSwitch("en" as Locale)}
              aria-pressed={!isEs}
              aria-label={t("language.switchToEnglish")}
              className={`px-3 py-1.5 text-xs font-black tracking-widest transition-colors min-h-[36px] min-w-[44px] ${
                !isEs ? "bg-black text-white" : "bg-white text-black hover:bg-stone-100"
              }`}
            >
              {t("language.english")}
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="bg-black text-white border-black">
            {t("language.switchToEnglish")}
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
