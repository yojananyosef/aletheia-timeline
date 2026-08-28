import type { Locale } from "./config";

// Event shape (subset) for localization purpose
export interface LocalizableEvent {
  id: string;
  slug?: string;
  title: string;
  description: string;
  fullArticle?: string;
  category: string;
  era: string;
  eraDescription: string;
  date: string;
  dates?: string;
  [key: string]: unknown;
}

// Content overrides: id or slug -> partial event translation
// For now skeleton with a few hand-picked examples. Expand incrementally.
type ContentOverride = Partial<Pick<LocalizableEvent, "title" | "description" | "fullArticle" | "category" | "era" | "eraDescription">>;

// Hand-translated P0 examples in Spanish (proof of concept)
// In production this would be a JSON file or CMS. Kept inline to avoid async import complexity.
const contentEs: Record<string, ContentOverride> = {
  // id-based overrides
  "1016": {
    title: "Adán",
    description: "Su nombre significa «rojo» u «hombre». Es el primer hombre creado por Dios; su esposa fue Eva. Adán recibió autoridad sobre la tierra. El pecado entró por Adán y Eva al comer del fruto prohibido en el Jardín del Edén, su hogar perdido pero que será restaurado.",
    // fullArticle intentionally left in English fallback to demonstrate fallback badge; add Spanish when available
  },
  "662": {
    title: "Caín",
    description: "Significado: «trabajador del hierro» o «lanza». Fue el hijo mayor de Adán y Eva y el asesino de Abel. Trabajaba la tierra y ofreció sus productos a Dios. El Señor rechazó su ofrenda pero aceptó la de Abel.",
  },
  "663": {
    title: "Abel",
    description: "Significado: «aliento». Fue el segundo hijo de Adán y Eva. Abel murió a manos de su hermano Caín cuando su sacrificio fue aceptado por Dios y el de su hermano no. Abel fue pastor.",
  },
  // slug-based fallback also supported
  adam: { title: "Adán" },
  cain: { title: "Caín" },
  abel: { title: "Abel" },
};

const contentEn: Record<string, ContentOverride> = {
  // English is source; no overrides needed but keep structure for symmetry
};

const contentByLocale: Record<Locale, Record<string, ContentOverride>> = {
  es: contentEs,
  en: contentEn,
};

export function getLocalizedEvent<T extends LocalizableEvent>(event: T, locale: Locale): T & { _fallback?: boolean; _locale: Locale } {
  if (locale === "en") {
    return { ...event, _locale: locale };
  }
  const overrides = contentByLocale[locale];
  const byId = overrides[event.id];
  const bySlug = event.slug ? overrides[event.slug] : undefined;
  const merged = { ...(byId ?? {}), ...(bySlug ?? {}) } as ContentOverride;

  // If no override, return original with fallback flag false? For es, we fallback to en source.
  // Detect if any translatable field is overridden; if not, mark fallback for UI badge
  const hasOverride = Object.keys(merged).length > 0;
  if (!hasOverride) {
    return { ...event, _fallback: locale === "es", _locale: locale };
  }
  return { ...event, ...merged, _fallback: false, _locale: locale } as T & { _fallback?: boolean; _locale: Locale };
}

export function localizeEvents<T extends LocalizableEvent>(events: T[], locale: Locale) {
  return events.map((e) => getLocalizedEvent(e, locale));
}

export function hasTranslation(event: LocalizableEvent, locale: Locale): boolean {
  if (locale === "en") return true;
  const o = contentByLocale[locale];
  return !!(o[event.id] || (event.slug && o[event.slug]));
}

export function getTranslationCoverage(events: LocalizableEvent[], locale: Locale) {
  const total = events.length;
  const translated = events.filter((e) => hasTranslation(e, locale)).length;
  return { total, translated, coverage: total ? translated / total : 0 };
}
