import { NextRequest, NextResponse } from "next/server";
import events from "@/data/events.json";
import { isValidLocale, defaultLocale } from "@/i18n/config";
import { getLocalizedEvent } from "@/i18n/content";
import { formatDateString, translateCategory, translateEra, translateEraDescription } from "@/i18n/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const langParam = searchParams.get("lang");
    const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
    const acceptLang = request.headers.get("accept-language")?.split(",")[0]?.split("-")[0];
    let locale = defaultLocale;
    if (isValidLocale(langParam)) locale = langParam;
    else if (isValidLocale(cookieLocale)) locale = cookieLocale as typeof locale;
    else if (isValidLocale(acceptLang)) locale = acceptLang as typeof locale;

    const sortedEvents = [...events].sort((a, b) => a.year - b.year);

    // If locale is default (es) but data already has Spanish dates, we still need to localize category/era and fallback content.
    // For 'en', return original; for 'es', apply localization layer.
    if (locale === "es") {
      const localized = sortedEvents.map((ev: any) => {
        const loc = getLocalizedEvent(ev as any, locale) as any;
        return {
          ...loc,
          category: translateCategory(ev.category, locale),
          era: translateEra(ev.era, locale),
          eraDescription: translateEraDescription(ev.era, locale),
          date: formatDateString(ev.date, locale),
          dates: ev.dates ? formatDateString(ev.dates, locale) : ev.dates,
        };
      });
      return NextResponse.json(localized);
    }

    // en: ensure dates normalized to BC/AD and categories/eras stay English
    const enLocalized = sortedEvents.map((ev: any) => ({
      ...ev,
      date: formatDateString(ev.date, "en"),
      dates: ev.dates ? formatDateString(ev.dates, "en") : ev.dates,
    }));
    return NextResponse.json(enLocalized);
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { error: "Error fetching events" },
      { status: 500 }
    );
  }
}
