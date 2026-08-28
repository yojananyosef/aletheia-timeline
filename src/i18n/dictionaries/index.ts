import es from "./es";
import en from "./en";
import type { Locale } from "../config";

export const dictionaries = { es, en } as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function getDictionary(locale: Locale): Dictionary {
  return (dictionaries[locale] ?? dictionaries.es) as Dictionary;
}

// Flat key helper: "home.cta" -> "EXPLORAR ERAS"
export function getNestedValue(obj: Record<string, unknown>, path: string): string | undefined {
  const parts = path.split(".");
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur && typeof cur === "object" && p in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return undefined;
    }
  }
  return typeof cur === "string" ? cur : undefined;
}
