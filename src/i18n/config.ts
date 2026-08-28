export type Locale = "es" | "en";

export const defaultLocale: Locale = "es";
export const locales: Locale[] = ["es", "en"];

export const localeNames: Record<Locale, string> = {
  es: "Español",
  en: "English",
};

export const localeCookieName = "NEXT_LOCALE";
export const localeStorageKey = "locale";

export function isValidLocale(value: string | null | undefined): value is Locale {
  return value === "es" || value === "en";
}

export function getLocaleFromCookie(cookieHeader: string | null | undefined): Locale | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`${localeCookieName}=([^;]+)`));
  const v = match?.[1];
  return isValidLocale(v) ? v : null;
}
