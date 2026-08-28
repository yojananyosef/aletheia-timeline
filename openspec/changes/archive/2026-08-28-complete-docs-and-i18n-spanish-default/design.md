## Context

El repo `biblical-timeline` es un Next.js 16 (App Router) + React 19 + Tailwind + Framer Motion, con 825 eventos en `src/data/events.json` (origen inglés, pero `date` ya en `a.C.` y `eraDescription` en español). No existe infraestructura i18n: strings mezclados en 6 archivos (`layout.tsx`, `page.tsx`, 4 componentes de `features/timeline`). `html lang="es"` hardcodeado, `TimeScale.formatYear` retorna `BC/AD` fijo. `README.md` es placeholder de `bun init`, `DOCUMENTATION.md` describe stack inexistente (Prisma/SQLite, Next 14). Tests: Vitest + Playwright e2e. Objetivo: README veraz + i18n español-by-default total.

Referencia: `proposal.md` Why/What.

## Goals / Non-Goals

**Goals:**
- README veraz que refleje código real y sea fuente de verdad documental.
- Español por defecto 100% localizado en UI estática y fechas; inglés secundario funcional sin deuda i18n.
- Infra tipada, 0 o mínima dependencia, sin mismatch SSR, con fallback seguro y traducibilidad incremental de los 825 eventos.
- Selector accesible y SEO `lang` dinámico.

**Non-Goals:**
- Traducción humana completa de los 825 `fullArticle` en este cambio (se deja capa incremental + fallback).
- Migración a DB o CMS; `events.json` sigue como fuente en FS.
- Rutas `/es`/`en` con middleware complejo si no aporta SEO diferencial significativo (se documenta alternativa y se elige estrategia más simple primero).
- Reescribir estilos NAAS o lógica de scroll/observer.

## Decisions

**D1: Infra custom `React.Context` + diccionarios tipados vs. `next-intl` / `i18next`**
- *Decisión*: Custom ligero: `src/i18n/config.ts` (`Locales`, `defaultLocale='es'`), `src/i18n/dictionaries/{es,en}.ts` (objetos tipados con `as const`), `src/i18n/context.tsx` (`I18nProvider`, `useTranslation`), `src/i18n/utils.ts` (`formatYear`, `translateEra/Category`).
- *Rationale*: Proyecto ya pequeño, `next-intl` añade 20-40kB + complejidad de `next.config`/`middleware` para App Router; custom da control total, type-safety sin codegen, y basta para 2 locales. `next-intl` solo si a futuro se requieren plurales ICU complejos, que no existen (textos cortos).
- *Alternative*: `next-intl` — descartado por overhead y porque `events.json` requiere igualmente capa de contenido custom.

**D2: Estrategia de locale persistence y routing**
- *Decisión*: (a) Estado en `React.Context` + `localStorage('locale')` + `cookie('NEXT_LOCALE')` + `html lang` dinámico via `layout.tsx` client wrapper. (b) No segmentar `app/[locale]` en primera iteración; mantener rutas `/` y `/timeline` y resolver locale en provider (lectura `cookie` server-side via `cookies()` para SSR inicial, fallback `es`). Añadir `LanguageSwitcher` que hace `setLocale` y escribe cookie/localStorage y dispara `document.documentElement.lang = locale`.
- *Rationale*: Evita duplicar `app` tree y middleware redirect; SEO se cubre con `metadata` dinámica y `<link rel="alternate">` opcional sin necesidad de paths locales. Migración a `app/[locale]` queda como evolución documentada si se requiere `hreflang` por URL.
- *Alternative*: `app/[locale]/...` con `middleware.ts` — más SEO explícito pero rompe links actuales y exige mover todos los `page.tsx`; se pospone.

**D3: Diccionarios — separación UI vs. contenido**
- *Decisión*: Dos capas: (1) `ui` dict (`es.ts`/`en.ts`) para strings estáticos ~80 claves (hero, nav, eras, modal labels, timescale, metadata, a11y). (2) `content` dict para eventos: `src/i18n/content/es.json` (mapeo `id/slug -> {title, description, fullArticle?, category?, era?}`) generado/progresivo; utilidad `getLocalizedEvent(event, locale)` que hace spread con fallback. No mutar `events.json`.
- *Rationale*: Permite traducir UI 100% en un PR y contenido incrementalmente sin tocar 825 objetos base ni romper `GET /api/events`.
- *Alternative*: Duplicar `events.json` por locale — duplica 2MB y sincronización.

**D4: Fechas y categorías localizadas**
- *Decisión*: `formatYear(year:number, locale)` → `es: "3899 a.C." / "33 d.C."`, `en: "3899 BC" / "33 AD"` (nota `d.C.` minúscula por RAE vs. `AD` inglés). Para `event.dates` (rango) y `event.date`, exponer helper `formatDateRange(event, locale)` que si `locale==='es'` reemplaza `BC→a.C.` y `AD→d.C.` y normaliza. Categorías: map `01 - FIRST GENERATION` → `es: "01 - PRIMERA GENERACIÓN"` vía `categoryTranslations[locale][category]`; eras: `AGE of PATRIARCHS` → `ERA DE LOS PATRIARCAS`.
- *Rationale*: Campos `date` ya vienen `a.C.` pero `dates` viene `BC`; unificar evita mezcla observada en audit (`grep` encontró 800+ mixes).
- *Trade-off*: No se recalcula `year` → `date` desde `year` para no perder matices; se normaliza string.

**D5: Localización de `events.json` en runtime vs. build**
- *Decisión*: Helper puro en cliente + opcional `GET /api/events?lang=` que reusa helper server-side. `TimelineContainer` importa `events` vía fetch y aplica `localizeEvents(events, locale)` memoizado. No SSR blocking.
- *Rationale*: Evita aumentar bundle con duplicado; fetch ya existe (`TimelineContainer:110`). Cache con `useMemo`.
- *Alternative*: Generar `events.es.json`/`events.en.json` estáticos — viable pero añade step build.

**D6: `html lang` y metadata**
- *Decisión*: `src/app/layout.tsx` pasa a ser Client wrapper o Server con `cookies()`: `const locale = cookieStore.get('NEXT_LOCALE')?.value ?? 'es'` y `<html lang={locale}>`. `metadata` generada via `generateMetadata()` que lee locale y retorna título/descripción del dict. Tras cambio de idioma, `useEffect` sync `document.documentElement.lang`.
- *Rationale*: Next 16 metadata API soporta `generateMetadata`; evita mismatch.
- *Risk*: App Router `layout.tsx` es Server por defecto; al usar `cookies()` se vuelve dynamic — acceptable, se documenta `export const dynamic = 'force-dynamic'` si afecta cache.

**D7: Tests**
- *Decisión*: Parametrizar `TimelineCard.test.tsx` por locale: `it.each(['es','en'])` y proveer wrapper `I18nProvider`. E2e `qa-timeline.mjs` añade chequeo post-switch: click switch → assert `html[lang]`, `TimeScale` texto, y `Interaction` intacta.

## Risks / Trade-offs

- **Hydration mismatch si server `es` y client `en` (localStorage)** → Mitigación: server lee cookie (set en switch), no solo localStorage; primer paint usa `es`, luego efecto corrige a `en` si cookie difiere; se evita flicker manteniendo cookie sync.
- **Bundle size por diccionarios de contenido parcial (800 entradas × 3 campos)** → Mitigación: UI dict pequeño (<5kB); content dict lazy `import()` por locale si supera 100kB; por ahora inline ya que traducción inicial será parcial (<50 entradas).
- **Traducción incompleta de `fullArticle` (HTML)** → Mitigación: Fallback con badge “Contenido en inglés — traducción en progreso” y tracking de cobertura `npm run i18n:coverage`.
- **Rutas sin `/en` pueden penalizar SEO multilocale** → Mitigación: Añadir `<link rel="alternate" hreflang>` y sitemap con `?lang=`; si métrica SEO en caída, migrar a `[locale]` en follow-up (diseño ya lo contempla).
- **Mantener sync de `categoryTranslations` con `events.json` categorías (14 variantes con typo `12 - REFORMATION` vs `12 - THE REFORMATION`)** → Mitigación: script `generate-i18n-keys.mjs` que scanea `events.json` y valida que todo `category` tenga clave en ambos locales, falla CI si falta.

## Migration Plan

1. Deploy README nuevo (no breaking). Mergear primero `project-docs`.
2. Añadir `src/i18n/*` + provider + switcher detrás de feature flag `NEXT_PUBLIC_I18N=1` para QA en preview; default `es` garantiza no regresión.
3. Migrar strings por componente en orden: `TimeScale` (menor riesgo) → `EraSelector` → `TimelineCard` → `TimelineContainer` → `page.tsx`/`layout.tsx`. Cada migración con test verde.
4. Activar `GET /api/events?lang=` y `getLocalizedEvent` con fallback; desplegar y verificar e2e.
5. Remover hardcodes restantes, habilitar `eslint` rule `no-restricted-syntax` para literals fuera de `i18n`.
6. Rollback: si bug, `I18nProvider default es` ya hace fallback total; revertir `src/i18n` no afecta `events.json`.

## Open Questions

- ¿Se desea traducción automática inicial de los 825 `description` via LLM (calidad media) para acelerar cobertura, o solo humana curada? → Por ahora manual incremental; si se decide MT, se añade pipeline `scripts/translate-events.mjs` con revisión.
- ¿Se introducirá `app/[locale]` en Q2 si se prioriza SEO internacional? → Decisión diferida; diseño ya compatible.

