# project-docs Specification

## Purpose
Provee documentación exhaustiva y veraz del Timeline Bíblico para onboarding, contribución y operación, reemplazando el README placeholder y alineando la documentación con el código real.

## Requirements

### Requirement: README completo y veraz
El sistema SHALL proveer un `README.md` en español (idioma por defecto del proyecto) que describa de forma completa qué es el proyecto, para qué sirve, y cómo usarlo, sin contradecir el código fuente.

#### Scenario: Usuario nuevo entiende el proyecto desde el README
- **WHEN** un desarrollador abre `README.md` en la raíz del repo
- **THEN** encuentra: (1) descripción y origen (adaptación de `timeline.biblehistory.com` / AmazingFacts con 825 eventos), (2) demo/screenshot, (3) funcionalidades clave, (4) stack real verificado contra `package.json`, (5) estructura de carpetas, (6) modelo de datos `events.json` con ejemplo, (7) instalación con `bun`, (8) scripts `dev/build/start/test`, (9) guía de testing (Vitest + Playwright e2e), (10) sistema de diseño NAAS v2.1 y accesibilidad WCAG 2.2 AA, (11) guía de contribución y licencia, todo en español con sección breve en inglés linkeada

#### Scenario: README no contiene información obsoleta
- **WHEN** se valida el README contra el repo (`package.json`, `src/`, `events.json`)
- **THEN** no menciona Prisma/SQLite ni Next 14 si el proyecto usa Next 16 sin DB, ni rutas inexistentes; cualquier referencia legacy se marca explícitamente como “histórico”

### Requirement: Documentación de funcionalidades
El sistema SHALL documentar exhaustivamente las funcionalidades observables en `README.md` (sección dedicada) reflejando el comportamiento real de `src/features/timeline/*` y `src/app/*`.

#### Scenario: Funcionalidades listadas coinciden con la UI
- **WHEN** un usuario lee la sección “Funcionalidades”
- **THEN** ve descritos: Home hero (AIDA attention + CTA EXPLORAR ERAS), selector de 3 Eras (Patriarcas / Israel / Cristo) y 13 Categorías/periodos, timeline horizontal con snap + drag + rueda + botones de navegación, `TimeScale` con barra de progreso y año actual, `Calm Mode`, modales de evento (artículo, versículo, escrituras, relacionados, imagen/placeholder), y TimeScale background decor; cada una con breve comportamiento y componente responsable (`TimelineContainer:521`, `EraSelector:91`, `TimelineCard:201`, `TimeScale:57`)

### Requirement: Documentación de arquitectura y modelo de datos
El sistema SHALL documentar la arquitectura Screaming + App Router, la estructura de `src/data/events.json` (825 entradas, campos `id, title, description, fullArticle, verse, date, year, category, era, eraDescription, slug, period, dates, scriptures, related, row, startdate, enddate, imageUrl`) y el sistema NAAS v2.1.

#### Scenario: Arquitectura verificable
- **WHEN** un contribuidor inspecciona `src/` y `src/data/events.json`
- **THEN** el README le permite mapear cada carpeta/archivo a su propósito sin sorpresa (ej. `src/features/timeline/TimelineContainer.tsx` orquesta estado/scroll/eras) y entender el mapeo forzado de categorías a eras (`TimelineContainer:65-79`)

### Requirement: Instrucciones de instalación y operación
El sistema SHALL proveer instrucciones reproducibles para instalar, ejecutar, testear y buildear el proyecto usando Bun.

#### Scenario: Instalación desde cero
- **WHEN** un usuario ejecuta `bun install && bun dev` según el README
- **THEN** la app levanta en `http://localhost:3000` y `http://localhost:3000/timeline` sin pasos extra no documentados; `bun test` y `bun run test:e2e:all` se describen con prerequisitos

### Requirement: DOCUMENTATION.md alineada o deprecada
El sistema SHALL garantizar que `DOCUMENTATION.md` no contradiga al `README.md` ni al código.

#### Scenario: Consistencia documental
- **WHEN** se lee `DOCUMENTATION.md` tras el cambio
- **THEN** o bien está actualizada y referencia al README como fuente de verdad, o bien contiene un encabezado de deprecación que redirige al README y explica qué secciones legacy ya no aplican (ej. Prisma)
