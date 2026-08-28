## Why

El proyecto `biblical-timeline` es un Timeline Bíblico Interactivo con 825 eventos desde la creación hasta las profecías de Apocalipsis, pero sufre dos problemas críticos: (1) la documentación es mínima y desactualizada (`README.md` solo contiene instrucciones genéricas de `bun init`, `DOCUMENTATION.md` describe un stack/architecture obsoleta con Prisma/SQLite que no existe en el código) lo que impide onboarding y contribución; y (2) el i18n está mezclado — `html lang="es"` pero `BIBLICAL TIMELINE` y `BC/AD` en inglés, `INICIO/CAMBIAR ERA` en español, `Versículo de Referencia` conviviendo con `title/description` en inglés y `category` como `01 - FIRST GENERATION`. Se necesita español como idioma por defecto completo (proyecto para audiencia hispana) y inglés como secundario bien soportado.

## What Changes

- **README completo**: Reemplazar `README.md` placeholder con documentación exhaustiva: qué es el proyecto (origen en `timeline.biblehistory.com`, adaptación Next.js), funcionalidades (navegación por 3 Eras → 13 Categorías → 825 eventos, scroll horizontal con `TimeScale`, `Calm Mode`, modales con artículo/versículos/relacionados), arquitectura (App Router, `src/features/timeline`, `src/data/events.json`, `src/styles/globals.css` NAAS v2.1), stack real (Next 16 / React 19 / Tailwind 3 / Framer Motion / Bun / Vitest / Playwright), estructura de datos (`events.json` schema), instalación/ejecución/tests, diseño NAAS, accesibilidad WCAG 2.2 AA y roadmap i18n.
- **Corrección DOCUMENTATION.md**: Alinear con implementación actual o marcar como legacy y referenciar al nuevo README.
- **Sistema i18n decente**:
  - Introducir infraestructura ligera sin dependencia pesada (`next-intl` evaluado vs. solución custom con `React.Context` + diccionarios tipados `es`/`en`), con `es` por defecto, `en` secundario, sin neologismos de rutas (`/es` y `/en` o query param con persistencia en `localStorage` + `html lang` dinámico).
  - Externalizar todos los strings UI hardcodeados: `Home`/`INICIO`, `CAMBIAR ERA`/`Change Era`, `BIBLICAL TIMELINE`/`LÍNEA DE TIEMPO BÍBLICA`, `Versículo de Referencia`, `Escrituras`, `Eventos Relacionados`, `EXPLORAR ERAS`, `EyeOff/Wind` tooltips, `Exploring History`, `BC/AD` → `a.C./d.C.` localizado.
  - Localizar datos: añadir capa de traducción para `title`, `description`, `fullArticle`, `category`, `era`, `eraDescription`, `date`/`dates` (formateo `a.C.` vs `BC`), manteniendo compatibilidad con `events.json` actual (origen inglés) mediante diccionarios `src/i18n/dictionaries` o transformación en build.
  - Proveedor `LanguageContext` + hook `useTranslation` + componente `LanguageSwitcher` accesible, integrado en `layout.tsx` y `TimelineContainer` nav.
  - Actualizar `TimeScale.formatYear` para respetar locale (`es`: `3899 a.C.` / `33 d.C.`, `en`: `3899 BC` / `33 AD`).
  - Asegurar SSR/hidratación correcta, SEO (`lang` attribute, `metadata` por locale), y tests actualizados.

## Capabilities

### New Capabilities
- `project-docs`: Documentación completa y veraz del proyecto — README exhaustivo, arquitectura, funcionalidades, modelo de datos, instalación y guía de contribución.
- `i18n`: Sistema de internacionalización con español por defecto y inglés secundario, incluyendo infraestructura, diccionarios, selector de idioma, y localización de UI + contenidos.

### Modified Capabilities
<!-- Ninguna capability existente tiene spec previo en openspec/specs; todas son nuevas. Si en el futuro existiera spec de timeline, se marcaría como modificada. -->

## Impact

- **Código afectado**: `src/app/layout.tsx` (lang dinámico, provider), `src/app/page.tsx` (hero strings), `src/features/timeline/*` (4 componentes), `src/data/events.json` (no se muta, se añade capa de traducción), nuevo `src/i18n/` (context, dictionaries, utils), `README.md`, `DOCUMENTATION.md`, `src/test/*`.
- **APIs**: Ninguna breaking API externa; `GET /api/events` podrá añadir negociación de idioma vía `Accept-Language` o query `?lang=` (no breaking, fallback `es`).
- **Dependencias**: Opción A sin deps nuevas (context custom); Opción B añade `next-intl` (~pequeña). Se prioriza 0 deps para mantener `bun.lock` ligero.
- **Sistemas**: Build Next.js, Vitest + Playwright (tests deberán parametrizarse por locale), SEO/metadata.
- **Riesgo migración**: Bajo; todo cambio es aditivo con fallback a español si falta traducción. No se altera `events.json` en disco, solo vista localizada.
