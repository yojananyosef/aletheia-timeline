import type { Locale } from "./config";
import { dictionaries } from "./dictionaries";

// Format year according to locale: es => "3899 a.C." / "33 d.C.", en => "3899 BC" / "33 AD"
export function formatYear(year: number, locale: Locale): string {
  const abs = Math.abs(year);
  if (locale === "es") {
    return `${abs} ${year < 0 ? "a.C." : "d.C."}`;
  }
  return `${abs} ${year < 0 ? "BC" : "AD"}`;
}

// Normalize date strings like "3899 a.C." or "3899–2969 BC" to locale
export function formatDateString(dateStr: string, locale: Locale): string {
  if (!dateStr) return dateStr;
  if (locale === "es") {
    // BC -> a.C., AD -> d.C.
    return dateStr.replace(/\bBC\b/g, "a.C.").replace(/\bAD\b/g, "d.C.");
  } else {
    return dateStr.replace(/a\.C\./g, "BC").replace(/d\.C\./g, "AD");
  }
}

export function formatDateRange(dates: string | undefined, locale: Locale): string {
  if (!dates) return "";
  return formatDateString(dates, locale);
}

export function translateEra(era: string, locale: Locale): string {
  const dict = dictionaries[locale].erasMap as Record<string, string>;
  return dict[era] ?? dictionaries[locale].categories[era as keyof typeof dictionaries["es"]["categories"]] ?? era;
}

export function translateCategory(category: string, locale: Locale): string {
  const dict = dictionaries[locale].categories as Record<string, string>;
  return dict[category] ?? category;
}

export function translateEraDescription(era: string, locale: Locale): string {
  const dict = dictionaries[locale].erasDescription as Record<string, string>;
  return dict[era] ?? era;
}

// Era derivation from category (same logic as TimelineContainer) but returns translated era
export function deriveEraForCategory(category: string, locale: Locale): { era: string; eraDescription: string } {
  const catNum = parseInt(category.split(" - ")[0]) || 0;
  let eraEn = "";
  if (catNum >= 1 && catNum <= 4) eraEn = "AGE of PATRIARCHS";
  else if (catNum >= 5 && catNum <= 8) eraEn = "AGE of ISRAEL";
  else if (catNum >= 9 && catNum <= 13) eraEn = "AGE of CHRIST";
  else eraEn = "AGE of PATRIARCHS";

  return {
    era: translateEra(eraEn, locale),
    eraDescription: translateEraDescription(eraEn, locale),
  };
}
