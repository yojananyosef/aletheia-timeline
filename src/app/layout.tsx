import type { Metadata } from "next";
import { Space_Grotesk, Lexend } from "next/font/google";
import "@/styles/globals.css";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["300", "400", "500", "600", "700"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://timeline.johan.cl";
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  title: {
    default: "Aletheia Timeline",
    template: "%s · Aletheia Timeline",
  },
  description:
    "825 eventos desde la Creación hasta las profecías de Apocalipsis. Explora la historia bíblica en orden, era por era.",
  openGraph: {
    type: "website",
    siteName: "Aletheia Timeline",
    locale: "es_CL",
    alternateLocale: ["en_US"],
    title: "Aletheia Timeline",
    description:
      "825 eventos desde la Creación hasta las profecías de Apocalipsis. Explora la historia bíblica en orden, era por era.",
  },
  twitter: { card: "summary_large_image" },
};

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "700"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${spaceGrotesk.variable} ${lexend.variable} font-body antialiased selection:bg-intent-action selection:text-text-main`}>
        <ServiceWorkerRegister />
        <main className="min-h-screen flex flex-col">{children}</main>
      </body>
    </html>
  );
}
