## Context

Routing actual es `/` y `/timeline` con cookie+localStorage. Para SEO se requiere `app/[locale]`. Ver proposal.

## Goals / Non-Goals

Goals: URLs `/es|en`, middleware negociación, compat ?lang, hreflang. Non-Goals: i18n de contenido (A), búsqueda (D).

## Decisions

**D1: app/[locale] vs query** — Se elige `app/[locale]` con `generateStaticParams` `['es','en']` por SEO explícito. Query queda como compat redirect. Alternativa solo query es más simple pero no cumple spec SEO.

**D2: Middleware matcher** — `matcher: ['/((?!api|_next/static|_next/image|favicon.ico|placeholder.svg|images).*)']` para no interceptar assets. Lógica: if `path` startsWith `/es|/en` → set cookie y continue; else if `?lang` → redirect; else negotiate.

**D3: Root layout** — `src/app/layout.tsx` mínimo (`html` sin lang) delega a `src/app/[locale]/layout.tsx` que sí setea `lang` y `I18nProvider`. Esto evita duplicar `html` y cumple Next 16 constraint de lang en segment.

## Risks / Trade-offs

- **Redirect loop** → mitigación: middleware no redirige si ya tiene locale.
- **Static generation duplicada** → `next build` genera 2× páginas, tiempo +100% pero aceptable (5 → ~10 pages).

## Migration Plan

1. Crear `src/app/[locale]/layout.tsx` + `page.tsx` wrapper, mover `timeline/page.tsx`.
2. Añadir `src/middleware.ts` + `generateStaticParams`.
3. Actualizar `LanguageSwitcher` y tests e2e para nuevas URLs.
4. Mantener redirect `?lang` 6 meses, luego deprecar.

## Open Questions

- ¿Sitemap dinámico por locale? Diferido, se puede añadir `src/app/sitemap.ts` que itere locales.
