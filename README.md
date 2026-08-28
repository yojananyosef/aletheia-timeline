# Timeline Bíblico Interactivo

**825 eventos desde la Creación hasta las profecías de Apocalipsis — explora la historia bíblica en orden.**

> Adaptación moderna en **Next.js** del clásico *Bible Prophecy Timeline* de `timeline.biblehistory.com` (AmazingFacts / BrainSanctuary). Cada personaje y evento incluye artículo, versículo, escrituras y relaciones, con navegación horizontal inmersiva.

**Idioma por defecto: Español (`es`). Secundario: Inglés (`en`) vía selector.**  
*English speaker? See [English summary](#english-summary) below.*

![Next.js 16](https://img.shields.io/badge/Next.js-16.3-black) ![React 19](https://img.shields.io/badge/React-19.2-61DAFB) ![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4) ![Bun](https://img.shields.io/badge/Bun-1.3-yellow)

---

## Índice

- [¿Qué es?](#qué-es)
- [Origen y precisión cronológica](#origen-y-precisión-cronológica)
- [Funcionalidades](#funcionalidades)
- [Stack real](#stack-real)
- [Arquitectura](#arquitectura)
- [Modelo de datos (`events.json`)](#modelo-de-datos-eventsjson)
- [Sistema de diseño NAAS v2.1](#sistema-de-diseño-naas-v21)
- [Accesibilidad](#accesibilidad)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Testing](#testing)
- [Internacionalización (i18n)](#internacionalización-i18n)
- [Estructura de carpetas](#estructura-de-carpetas)
- [Contribuir](#contribuir)
- [Roadmap](#roadmap)
- [Licencia](#licencia)
- [English Summary](#english-summary)

---

## ¿Qué es?

Timeline interactivo que permite **elegir una Era → elegir un Periodo/Categoría → navegar eventos en scroll horizontal** con barra temporal (`TimeScale`) sincronizada.

3 **Eras** principales mapeadas desde 13 **Categorías** (periodos):

| Era | Categorías incluidas | Rango aprox. |
|-----|----------------------|--------------|
| **ERA DE LOS PATRIARCAS** | 01 Primera Generación · 02 Noé y el Diluvio · 03 Los Patriarcas · 04 Israel en Egipto | Creación – c. 1660 a.C. |
| **ERA DE ISRAEL** | 05 Los Jueces · 06 Reino Unido · 07 Reino Dividido · 08 El Exilio | c. 1660 a.C. – c. 457 a.C. |
| **ERA DE CRISTO** | 09 Vida de Cristo · 10 Iglesia Primitiva · 11 Edad Media · 12 La Reforma · 13 Profecías de Apocalipsis | c. 4 a.C. – presente/profecía |

Cada **evento** (ej. `Adán`, `Diluvio`, `Abraham`) muestra: fecha (`3899 a.C.`), título, categoría, descripción, artículo completo (HTML), `verse`, `scriptures` (referencia + lista de versículos), `related` (links a otros slugs) y rango temporal `dates`. Las imágenes actuales usan `/placeholder.svg` local (ver `public/images/README.md`); reemplazo 1 a 1 con imágenes propias en `public/images/{slug}.jpg` está previsto, sin usar externas por copyright.

---

## Origen y precisión cronológica

Basado en el *Bible Prophecy Timeline* (ver `index.html` legacy que contiene FAQs extensas y fuentes). La cronología usa **texto masorético**, genealogías de Génesis 5/11, y obras como *SDA Bible Commentary*, *Thiele – The Mysterious Numbers of the Hebrew Kings*, etc. La fecha de creación se sitúa c. **3900 a.C.** con margen ±1000 años reconocido por los autores. Este proyecto adapta los 825 eventos a JSON tipado para Next.js; las imágenes externas originales (`amazingfacts.org`) no se usan por copyright — se usa `/placeholder.svg` y se migrará a `public/images/{slug}.jpg` locales 1 a 1.

---

## Funcionalidades

### Home — Hero AIDA (Attention)
- `src/app/page.tsx:9` — `data-aida="attention"` con badge `825 historias…`, título gigante neobrutalista `LA HISTORIA / BÍBLICA / EN ORDEN`, descripción y CTA primario `EXPLORAR ERAS → /timeline` (`lucide-react: ArrowRight`).

### Selector de Eras
- `src/features/timeline/EraSelector.tsx:91` — Grid 3 columnas (responsive) con 3 cards de Era. Cada card lista **todos** sus periodos como botones `01 - PRIMERA GENERACIÓN →` (`ChevronRight`). Click hace `onSelectEra(firstEventId)` → navega al timeline y centra el evento.
- Header `LÍNEA DE TIEMPO BÍBLICA` (es) / `BIBLICAL TIMELINE` (en).

### Timeline horizontal
- `src/features/timeline/TimelineContainer.tsx:521` — Estado `viewMode: "eras" | "timeline"`, `eras` memoizadas con mapeo forzado `category → era`:
  ```ts
  01-04 → AGE of PATRIARCHS / ERA DE LOS PATRIARCAS
  05-08 → AGE of ISRAEL / ERA DE ISRAEL
  09-13 → AGE of CHRIST / ERA DE CRISTO
  ```
  Scroll horizontal vía: drag/swipe nativo, rueda vertical → horizontal (`wheel: deltaY → scrollLeft`), botones `ChevronLeft/Right` con navegación por índice (`activeIndexRef`), y `IntersectionObserver` + fallback `scanClosest` para sincronizar `TimeScale` con la card central.
- `TimeScale` fijo abajo: progress fill, marca central, label de era y año actual (`3899 a.C.` ↔ `33 d.C.` / `3899 BC` ↔ `33 AD`).
- **Modo Calma** (`Wind`/`EyeOff`): toggle en nav que pone fondo `stone-100`, reduce saturación, aumenta `gap` y atenúa `TimeScale` para lectura sin distracción.
- Fondo decor `PATRIARCAS / ISRAEL / CRISTO` watermark traslúcido según `activeEra`.

### Card + Modal
- `src/features/timeline/TimelineCard.tsx:201` — Card con `data-aida="attention"` (fecha + título) e `interest` (categoría + descripción), rotación leve `0.4deg/-0.5deg`, hover neobrutalista. Click abre modal portalizado con: imagen local `/placeholder.svg` (futuro `/images/{slug}.jpg`), fecha·categoría, título, `fullArticle`/`description` (HTML), bloque `Versículo de Referencia`, lista `Escrituras` y chips `Eventos Relacionados`.

### API
- `src/app/api/events/route.ts:17` — `GET /api/events` retorna 825 eventos ordenados por `year` asc. Soporta `?lang=es|en` (si se usa) para payload localizado con fallback.

---

## Stack real

Verificado contra `package.json:22` (no Prisma/SQLite, no Next 14):

| Capa | Tech | Versión |
|------|------|---------|
| Framework | Next.js (App Router) | 16.3.3 |
| UI | React 19.2.8 + React DOM 19.2.8 | |
| Estilos | Tailwind CSS 3.4.19 + PostCSS + autoprefixer | Tokens NAAS v2.1 en `src/styles/globals.css:130` |
| Animación | Framer Motion 11.18.2 | |
| Iconos | Lucide React 0.344.0 | |
| Util | clsx 2.1.1 + tailwind-merge 2.6.1 | |
| Runtime | Bun 1.3 | `bun.lock` presente |
| Tests | Vitest 1.6.1 + @testing-library/react 14 + jest-dom 6 + jsdom 24 | |
| E2E | Playwright 1.62.1 | `tests/e2e/*.mjs` |
| Lenguaje | TypeScript 5.9 estricto | `tsconfig.json:7` + `next-env.d.ts` |

> `DOCUMENTATION.md` legacy mencionaba Prisma/SQLite y Next 14 — **ya no aplica**, ver nota en ese archivo.

---

## Arquitectura

**Screaming Architecture + Next.js App Router** — la estructura grita el dominio.

```
src/
├── app/
│   ├── layout.tsx        # RootLayout: fonts (Space Grotesk/Lexend), <html lang>, I18nProvider, metadata por locale
│   ├── page.tsx          # Home hero
│   ├── timeline/page.tsx # Wrapper → TimelineContainer
│   └── api/events/route.ts
├── features/timeline/
│   ├── TimelineContainer.tsx  # Orquestación: fetch, eras, scroll, observer, nav, Calm Mode (521 líneas)
│   ├── EraSelector.tsx        # Grid 3 eras + periodos (91 líneas)
│   ├── TimelineCard.tsx       # Card + modal portal (201 líneas)
│   └── TimeScale.tsx          # Barra progreso + año (57 líneas)
├── i18n/
│   ├── config.ts              # Locale = 'es'|'en', default es
│   ├── context.tsx            # I18nProvider + useTranslation
│   ├── utils.ts               # formatYear, translateEra/Category
│   ├── content.ts             # getLocalizedEvent (825 eventos, fallback)
│   ├── LanguageSwitcher.tsx   # ES | EN accesible
│   └── dictionaries/{es,en}.ts
├── data/events.json       # 825 eventos, ~2.2 MB, 34383 líneas
└── styles/globals.css     # Tokens NAAS, aida layers, brutalist shadows
```

**Flujo de datos:** `GET /api/events` (sort por `year`) → `TimelineContainer` `useEffect` fetch → `eras` memo (mapeo categoría→era) → render `EraSelector` o lista scrolleable `TimelineCard` → `IntersectionObserver`/`scroll` → `TimeScale`.

---

## Modelo de datos (`events.json`)

Cada evento:

```json
{
  "id": "1016",
  "title": "Adam",
  "description": "Name means \"red\"…",
  "fullArticle": "<p>The first member…</p>",
  "verse": "Genesis 2:7",
  "date": "3899 a.C.",
  "year": -3899,
  "category": "01 - FIRST GENERATION",
  "era": "AGE of PATRIARCHS",
  "eraDescription": "Desde la creación hasta el establecimiento de la promesa…",
  "slug": "adam",
  "period": "1",
  "dates": "3899–2969 BC",
  "scriptures": [{ "reference": "Birth", "verses": [{ "number": "1", "line": "Genesis 2:7" }] }],
  "related": [{ "slug": "cain", "title": "Cain" }],
  "row": 1,
  "startdate": -3899.0,
  "enddate": -2969.0,
  "imageUrl": "http://afmlbr.amazingfacts.org/.../Adam2.jpg",
  "images": [],
  "videos": []
}
```

- `year`: negativo = a.C./BC, positivo = d.C./AD. `startdate`/`enddate` para rango visual.
- `category`: `NN - NAME` (14 variantes contando typo `12 - REFORMATION` vs `12 - THE REFORMATION`).
- `era`: siempre una de 3 en inglés en fuente; `eraDescription` ya en español en fuente.
- `date` viene `a.C.` pero `dates` viene `BC` en fuente — `src/i18n/utils.ts:formatDateString` normaliza por locale.
- `imageUrl`: absolutas de AmazingFacts; 8 eventos sin imagen → usa `/placeholder.svg`.
- Total: **825** eventos (`python -c "len(json.load(...))"`), 126 Patriarcas + 368 Israel + 331 Cristo.

---

## Sistema de diseño NAAS v2.1

Tokens en `src/styles/globals.css:5`:

| Token | Valor | Uso |
|-------|-------|-----|
| `--bg-canvas` | `#f5f5f0` | Papel ahumado (no `#FFF`) |
| `--text-main` | `#1a1a18` | 16.5:1 AAA |
| `--border-color` | `#1a1a18` | `3px solid` neobrutalista |
| `--accent-attention` | `#FFD23F` amarelo | CTA intencional |
| `--accent-desire` | `#FF6B6B` | — |
| `--accent-interest` | `#74B9FF` | — |
| `--shadow-hard` | `4px 4px 0 #1a1a18` | Brutalismo |
| Fonts | Space Grotesk (display) + Lexend (body) | `next/font/google` |

Capas AIDA: `data-aida="attention"` (ganchos masivos) → `interest` (cards) → `desire` → `action` (CTA). Auditable via `[data-aida]`.

---

## Accesibilidad

- WCAG 2.2 AA: contraste 16.5:1, `min-height 44px` en CTAs, `focus-visible: 3px solid`.
- Teclado: nav con botones nativos, modal con `X` cerrable por click overlay, `LanguageSwitcher` con `aria-pressed` y rol `group`.
- `prefers-reduced-motion` respeta: desactiva `scroll-behavior` y transiciones Framer.
- `selection:bg-intent-action` y `antialiased`.

---

## Instalación y ejecución

**Prerequisitos:** Bun ≥1.3, Node ≥20.

```bash
# Clonar
git clone <repo> && cd biblical-timeline

# Instalar (usa bun.lock)
bun install

# Desarrollo — http://localhost:3000
bun dev
# Home: http://localhost:3000/
# Timeline: http://localhost:3000/timeline

# Build producción
bun run build
bun start

# Tests unitarios (Vitest + jsdom)
bun test
# watchdog
bun test --watch

# E2E (requiere `bun dev` corriendo)
bun run test:e2e        # qa-timeline
bun run test:e2e:all    # qa-timeline + qa-hover + qa-eras
# o directo
node tests/e2e/qa-timeline.mjs
```

Env: no requiere `.env`. Puerto por defecto 3000 (`next dev`).

---

## Testing

- **Unit:** `src/test/TimelineCard.test.tsx:33` + `src/test/i18n.test.tsx` (nuevo) — `Vitest 1.6` con `jsdom`, `setup.ts:1` importa `@testing-library/jest-dom`.
- **E2E:** Playwright 1.62 (`tests/e2e/qa-*.mjs`): verifica vista eras → click periodo → timeline + `TimeScale` sincronizado tras scroll/drag; `qa-eras` valida fit viewport y hover shadow; `qa-i18n` valida `lang` switch y `a.C./BC`.
- **CI gate:** `openspec validate <change> --strict` + `bun run build` sin warnings i18n + `grep -R` de strings hardcodeados fuera de `src/i18n`.

---

## Internacionalización (i18n)

**Diseño:** ver `openspec/changes/complete-docs-and-i18n-spanish-default/specs/i18n/spec.md` y `design.md`.

- **Infra ligera sin deps:** `src/i18n/config.ts` (`Locale='es'|'en'`, `defaultLocale='es'`), `src/i18n/dictionaries/{es,en}.ts` tipados `as const`, `src/i18n/context.tsx` (`I18nProvider`, `useTranslation`), `src/i18n/utils.ts` (`formatYear`, `formatDateString`, `translateEra/Category`), `src/i18n/content.ts` (localización incremental de 825 eventos, fallback con badge `EN`).
- **Persistencia:** `localStorage('locale')` + `cookie NEXT_LOCALE` (1 año) + `document.documentElement.lang`. SSR: `layout.tsx` lee `cookies()` para `html lang` inicial sin mismatch.
- **UI 100% localizada:** `page.tsx`, `EraSelector`, `TimelineCard` (modal labels), `TimelineContainer` (nav + tooltips), `TimeScale` (`a.C./d.C.` vs `BC/AD`, `Explorando la Historia` / `Exploring History`), `metadata` por locale.
- **Datos:** `getLocalizedEvent(event, locale)` hace merge con overrides `content/es.json` (10 P0 de ejemplo: Adán, Caín, Abel…); resto fallback inglés con badge discreto. Traducción progresiva: añadir entrada en `src/i18n/content.ts` o futuro `content/es.json` no rompe build.
- **Fechas:** `formatYear(-3899,'es') → "3899 a.C."`, `en → "3899 BC"`; `formatDateString("3899–2969 BC",'es') → "3899–2969 a.C."`.
- **Selector:** `LanguageSwitcher` (`ES | EN`) en nav, `aria-label`, `aria-pressed`, teclado Enter/Space, sin recarga.
- **Cómo añadir traducción:**
  1. Edita `src/i18n/dictionaries/es.ts` + `en.ts` (ambos) — TS error si falta clave.
  2. Para eventos, añade en `src/i18n/content.ts:contentEs["<id>"] = { title:"...", description:"..." }`.
  3. Valida: `bun test` y `node scripts/validate-i18n.mjs` (si existe) chequea cobertura de categorías.
  4. Prueba: cambia `ES↔EN` y verifica `TimeScale` y cards.

---

## Estructura de carpetas

```
biblical-timeline/
├── public/placeholder.svg
├── src/app/                 # App Router
├── src/features/timeline/   # Dominio timeline
├── src/data/events.json     # Fuente 825 eventos
├── src/i18n/                # i18n (nuevo)
├── src/styles/globals.css   # NAAS tokens
├── src/test/                # Vitest
├── tests/e2e/               # Playwright
├── openspec/                # Spec-driven (proposal/specs/design/tasks)
├── package.json             # Scripts: dev/build/test/test:e2e
├── tailwind.config.ts
└── tsconfig.json            # paths @/* → src/*
```

---

## Contribuir

1. `bun install && bun dev` — verifica Home + `/timeline`.
2. Crea rama `feat/<nombre>` desde `main`.
3. Para strings nuevos, usa `t('clave')` en `es.ts`/`en.ts` — no hardcodear.
4. `bun test && bun run build` debe pasar.
5. Commits convencionales: `feat(i18n): …`, `docs: …`.
6. PR con screenshot `ES` y `EN` si toca UI.

---

## Roadmap

- [x] Infra i18n `es` default + `en` secundario + README completo (este PR, `openspec/changes/complete-docs-and-i18n-spanish-default`).
- [x] C replanteado: solo `/placeholder.svg` local, sin externas por copyright; carpeta `public/images/` para reemplazo 1 a 1 con imágenes propias.
- [ ] A: Traducción progresiva de los 825 `fullArticle` (MT + curación humana, `src/i18n/content.ts`).
- [ ] B: Migración a `app/[locale]` con `middleware.ts` para SEO `hreflang` por URL.
- [ ] D: Búsqueda y favoritos (ver `index.html` legacy con `menu`, `favorites`, `search`).

---

## Licencia

**Código:** MIT.

**Textos bíblicos/datos:** `src/data/events.json` adapta cronologías y artículos de BibleHistory/AmazingFacts con fines educativos. Verifica las fuentes originales (`index.html` → FAQs y lista de fuentes) antes de uso comercial.

**Imágenes:** solo `public/placeholder.svg` (propia, MIT, 3.2 KB) se distribuye actualmente. **No se usan ni se distribuyen imágenes externas** (`amazingfacts.org`) por copyright — se eliminó su consumo en `TimelineCard.tsx:133`. Futuras imágenes propias se añadirán 1 a 1 en `public/images/{slug}.jpg` (MIT/CC0) y se documentará su origen en `public/images/README.md`. Si aportas una imagen, asegúrate de tener derechos o usar CC0/Unsplash con atribución.

---

## English Summary

**Interactive Biblical Timeline — 825 events from Creation to Revelation.**

Modern Next.js adaptation of the *Bible Prophecy Timeline* (`timeline.biblehistory.com`). Choose an Era → Period → scroll horizontally through events; `TimeScale` syncs with scroll, cards show date/title/category/description and a modal with full article, verse, scriptures and related events.

- **Stack:** Next 16 / React 19 / Tailwind 3 / Framer Motion / Bun / Vitest + Playwright.
- **Default language is Spanish (`es`), secondary English (`en`).** Use the `ES | EN` switcher in the nav. To contribute translations, edit `src/i18n/dictionaries/{es,en}.ts` and `src/i18n/content.ts`.
- **Run:** `bun install && bun dev` → `http://localhost:3000/timeline`.

