import type { Locale } from "./config";
import esJson from "./content/es.json";
import enJson from "./content/en.json";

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
type ContentOverride = Partial<Pick<LocalizableEvent, "title" | "description" | "fullArticle" | "category" | "era" | "eraDescription">> & { _status?: "draft" | "reviewed" };

// JSON imported as Record<string, ContentOverride> with optional _status
const contentEs = esJson as Record<string, ContentOverride>;
const contentEn = enJson as Record<string, ContentOverride>;

const contentByLocale: Record<Locale, Record<string, ContentOverride>> = {
  es: contentEs,
  en: contentEn,
};

// Helper para filtrar _status al aplicar override
function stripStatus(override: ContentOverride): ContentOverride {
  const { _status, ...rest } = override as ContentOverride & { _status?: string };
  return rest;
}

export function getLocalizedEvent<T extends LocalizableEvent>(event: T, locale: Locale): T & { _fallback?: boolean; _locale: Locale; _status?: "draft" | "reviewed" } {
  if (locale === "en") {
    return { ...event, _locale: locale };
  }
  const overrides = contentByLocale[locale];
  const byId = overrides[event.id] ? stripStatus(overrides[event.id]) : undefined;
  const bySlug = event.slug && overrides[event.slug] ? stripStatus(overrides[event.slug]) : undefined;
  const merged = { ...(byId ?? {}), ...(bySlug ?? {}) } as ContentOverride;
  // Also capture status for coverage/debug (prefiere byId status)
  const status = (overrides[event.id] as ContentOverride & { _status?: string })?._status || (event.slug && (overrides[event.slug] as ContentOverride & { _status?: string })?._status) as "draft" | "reviewed" | undefined;

  const hasOverride = Object.keys(merged).length > 0;
  if (!hasOverride) {
    return { ...event, _fallback: locale === "es", _locale: locale };
  }
  return { ...event, ...merged, _fallback: false, _locale: locale, _status: status } as T & { _fallback?: boolean; _locale: Locale; _status?: "draft" | "reviewed" };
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
  // Conteo draft vs reviewed basado en _status
  let draft = 0;
  let reviewed = 0;
  if (locale !== "en") {
    const o = contentByLocale[locale];
    for (const ev of events) {
      const entry = o[ev.id] || (ev.slug ? o[ev.slug] : undefined);
      if (entry) {
        const s = (entry as ContentOverride & { _status?: string })._status;
        if (s === "draft") draft++;
        else if (s === "reviewed") reviewed++;
        else reviewed++; // sin status se considera reviewed (legacy)
      }
    }
  }
  return { total, translated, draft, reviewed, coverage: total ? translated / total : 0 };
}
