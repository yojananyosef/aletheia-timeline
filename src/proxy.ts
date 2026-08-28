import { NextResponse, NextRequest } from "next/server";
import { defaultLocale, isValidLocale, locales, type Locale } from "./i18n/config";

function getLocaleFromRequest(request: NextRequest): Locale {
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  if (isValidLocale(cookieLocale)) return cookieLocale as Locale;

  const accept = request.headers.get("accept-language");
  if (accept) {
    const preferred = accept.split(",")[0]?.split("-")[0]?.trim();
    if (isValidLocale(preferred)) return preferred as Locale;
  }
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Ignorar rutas internas, assets y not-found internos
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/_") || // _not-found, _error, etc. — evita loop en build
    pathname.startsWith("/api") ||
    pathname.includes(".") // archivos estáticos como placeholder.svg, favicon etc.
  ) {
    return NextResponse.next();
  }

  // Manejo ?lang=es|en -> set cookie y redirect a /{locale}/...
  const langParam = searchParams.get("lang");
  if (isValidLocale(langParam)) {
    const locale = langParam as Locale;
    searchParams.delete("lang");
    const newUrl = request.nextUrl.clone();
    if (pathname.startsWith(`/${locale}`)) {
      newUrl.pathname = pathname;
    } else if (locales.some((l) => pathname.startsWith(`/${l}`))) {
      newUrl.pathname = pathname.replace(/^\/(es|en)/, `/${locale}`);
    } else {
      newUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    }
    newUrl.search = searchParams.toString();
    const res = NextResponse.redirect(newUrl);
    res.cookies.set("NEXT_LOCALE", locale, { path: "/", maxAge: 60 * 60 * 24 * 180, sameSite: "lax" });
    return res;
  }

  // Si pathname ya tiene locale válido, set cookie y continuar
  const firstSegment = pathname.split("/")[1];
  if (isValidLocale(firstSegment)) {
    const res = NextResponse.next();
    const currentCookie = request.cookies.get("NEXT_LOCALE")?.value;
    if (currentCookie !== firstSegment) {
      res.cookies.set("NEXT_LOCALE", firstSegment, { path: "/", maxAge: 60 * 60 * 24 * 180, sameSite: "lax" });
    }
    return res;
  }

  // Sin locale en URL -> negociar y redirigir a /{locale}/pathname
  const locale = getLocaleFromRequest(request);
  const newUrl = request.nextUrl.clone();
  newUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.redirect(newUrl);
  res.cookies.set("NEXT_LOCALE", locale, { path: "/", maxAge: 60 * 60 * 24 * 180, sameSite: "lax" });
  return res;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|placeholder.svg|images).*)",
  ],
};
