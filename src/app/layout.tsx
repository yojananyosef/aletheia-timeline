import type { Metadata } from "next";
import { Space_Grotesk, Lexend } from "next/font/google";
import "@/styles/globals.css";
import { cookies } from "next/headers";
import { I18nProvider } from "@/i18n/context";
import { defaultLocale, isValidLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["300", "400", "500", "600", "700"],
});

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  let locale = defaultLocale;
  try {
    const cookieStore = await cookies();
    const v = cookieStore.get("NEXT_LOCALE")?.value;
    if (isValidLocale(v)) locale = v;
  } catch {
    // cookies() not available in some contexts (e.g., tests)
  }
  const dict = dictionaries[locale];
  return {
    title: dict.metadata.title,
    description: dict.metadata.description,
    alternates: {
      languages: {
        es: "/?lang=es",
        en: "/?lang=en",
      },
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialLocale = defaultLocale;
  try {
    const cookieStore = await cookies();
    const v = cookieStore.get("NEXT_LOCALE")?.value;
    if (isValidLocale(v)) initialLocale = v;
  } catch {
    // fallback
  }

  return (
    <html lang={initialLocale}>
      <body className={`${spaceGrotesk.variable} ${lexend.variable} font-body antialiased selection:bg-intent-action selection:text-text-main`}>
        <I18nProvider initialLocale={initialLocale}>
          <main className="min-h-screen flex flex-col">{children}</main>
        </I18nProvider>
      </body>
    </html>
  );
}
