## Why

Actualmente el locale se resuelve solo por `cookie NEXT_LOCALE` + `localStorage` + `Accept-Language`, sin rutas `/es`/`en`. Esto limita SEO `hreflang` por URL, sharing de links por idioma y `generateMetadata` por segmento. Para cumplir spec `i18n: SEO y metadatos por locale`, se necesita routing explícito `app/[locale]` con `middleware.ts` que persista y redirija, manteniendo compat con `?lang=` y cookie por 6 meses.

## What Changes

- **Estructura App Router**: mover `src/app/{page.tsx,layout.tsx,timeline/page.tsx,api/events}` a `src/app/[locale]/{page.tsx,timeline/page.tsx}` y crear `src/app/[locale]/layout.tsx` que lea `params.locale` + `cookies()` y provea `I18nProvider`. `src/app/layout.tsx` pasa a ser root mínimo que delega.
- **Middleware**: `src/middleware.ts` con `matcher: ['/((?!api|_next|.*\\.).*)']` que lee `NEXT_LOCALE` cookie, `Accept-Language`, y `:locale` param; si no hay locale en path, redirige 307 a `/${locale}/...` y setea cookie; si `?lang=es|en` presente, setea cookie y redirige a `/${lang}/...`.
- **Navegación**: `LanguageSwitcher` y `Link` usan `/${locale}/timeline` y `router.push` con locale; `generateMetadata` por `params.locale` y `alternates.languages` + `<link hreflang>`.
- **Compat**: mantener `?lang=` y cookie por 180 días como fallback; sitemap incluye ambas locales; `GET /api/events` ya soporta `?lang`, se alinea con nuevo routing.

## Capabilities

### New Capabilities
- `locale-routing`: Routing por locale con `app/[locale]`, middleware de negociación y SEO hreflang.

### Modified Capabilities
- `i18n`: Extiende “SEO y metadatos por locale” de alternates query a rutas explícitas `/{locale}`.

## Impact

- **Código**: `src/app/*` (move), `src/middleware.ts` nuevo, `src/i18n/*`, `next.config` no cambia, `src/app/api/events/route.ts` ya compatible.
- **Breaking**: URLs sin locale redirigen (307) a `/{locale}/...`; links externos con `?lang=` siguen funcionando vía redirect.
- **Build**: `next build` genera `/es` y `/en` static/dynamic; necesita `export const dynamicParams = false` y `generateStaticParams` para `['es','en']`.
- **SEO**: sitemap + `hreflang` por URL mejora discoverability; riesgo de duplicado si no se canonicaliza — mitigación con `alternates.canonical`.
