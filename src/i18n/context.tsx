"use client";

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import type { Locale } from "./config";
import { defaultLocale, isValidLocale, localeCookieName, localeStorageKey } from "./config";
import { dictionaries, getNestedValue } from "./dictionaries";

type Dictionary = (typeof dictionaries)["es"];

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
  dict: Dictionary;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLocale(initialLocale?: Locale): Locale {
  if (initialLocale && isValidLocale(initialLocale)) return initialLocale;
  if (typeof window !== "undefined") {
    const stored = window.localStorage.getItem(localeStorageKey);
    if (isValidLocale(stored)) return stored;
    const cookieMatch = document.cookie.match(new RegExp(`${localeCookieName}=([^;]+)`));
    const cookieVal = cookieMatch?.[1];
    if (isValidLocale(cookieVal)) return cookieVal as Locale;
  }
  return defaultLocale;
}

export function I18nProvider({ children, initialLocale }: { children: ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(() => getInitialLocale(initialLocale));

  // Sync html lang and storage
  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(localeStorageKey, locale);
    } catch {}
    // cookie for SSR next request
    document.cookie = `${localeCookieName}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  }, [locale]);

  // If initialLocale from server differs from client stored, respect server on mount
  useEffect(() => {
    if (initialLocale && isValidLocale(initialLocale) && initialLocale !== locale) {
      // only if cookie was set server-side, prefer it first render after hydration
      // avoid flicker: update state to match server if they diverge
      setLocaleState(initialLocale);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback((l: Locale) => {
    if (!isValidLocale(l)) return;
    setLocaleState(l);
  }, []);

  const t = useCallback(
    (key: string): string => {
      const dict = dictionaries[locale] as unknown as Record<string, unknown>;
      const val = getNestedValue(dict, key);
      if (val !== undefined) return val;
      // fallback to default locale
      const fallbackDict = dictionaries[defaultLocale] as unknown as Record<string, unknown>;
      const fb = getNestedValue(fallbackDict, key);
      if (fb !== undefined) {
        if (process.env.NODE_ENV !== "production") {
          console.warn(`[i18n] missing key "${key}" for locale "${locale}", fallback to "${defaultLocale}"`);
        }
        return fb;
      }
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[i18n] missing key "${key}" for both locales`);
      }
      return key;
    },
    [locale]
  );

  const value: I18nContextValue = {
    locale,
    setLocale,
    t,
    dict: dictionaries[locale] as Dictionary,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useTranslation must be used within I18nProvider");
  return ctx;
}

export function useLocale() {
  const { locale, setLocale } = useTranslation();
  return { locale, setLocale };
}
