import { I18nProvider } from "@/i18n/context";
import { defaultLocale, isValidLocale, type Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

export async function generateStaticParams() {
  return [{ locale: "es" }, { locale: "en" }];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> | { locale: string } }) {
  const resolved = params instanceof Promise ? await params : params;
  const raw = (resolved as { locale: string })?.locale;
  const locale: Locale = isValidLocale(raw) ? (raw as Locale) : defaultLocale;
  const dict = dictionaries[locale];
  return {
    title: dict.metadata.title,
    description: dict.metadata.description,
    alternates: {
      languages: {
        es: "/es/",
        en: "/en/",
        "x-default": "/es/",
      },
      canonical: `/${locale}/`,  // resuelto contra metadataBase
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const resolved = params instanceof Promise ? await params : params;
  const raw = (resolved as { locale: string })?.locale;
  const locale: Locale = isValidLocale(raw) ? (raw as Locale) : defaultLocale;

  return <I18nProvider initialLocale={locale}>{children}</I18nProvider>;
}
