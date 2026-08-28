# i18n Specification

## Purpose
Provee internacionalización decente con español como idioma por defecto completo y inglés como secundario, eliminando la mezcla actual y permitiendo UI y contenidos totalmente localizados sin romper la compatibilidad con los 825 eventos existentes.

## Requirements

### Requirement: Idioma por defecto español y secundario inglés
El sistema SHALL usar español (`es`) como idioma por defecto en todo render inicial, metadata, `html lang`, y fallback, con inglés (`en`) disponible como secundario seleccionable sin recarga completa.

#### Scenario: Carga inicial en español
- **WHEN** un usuario visita `/` o `/timeline` sin preferencia previa ni `Accept-Language: en`
- **THEN** ve toda la UI en español: hero “LA HISTORIA BÍBLICA EN ORDEN”, “Elige una era…”, “EXPLORAR ERAS”, nav “INICIO”/“CAMBIAR ERA”, EraSelector “LÍNEA DE TIEMPO BÍBLICA”, modales “Versículo de Referencia / Escrituras / Eventos Relacionados”, TimeScale “Explorando la Historia” y fechas `a.C./d.C.`, y `html lang="es"` + `metadata` en español

#### Scenario: Cambio a inglés persiste
- **WHEN** el usuario activa el selector a inglés
- **THEN** la UI completa cambia a inglés en <200ms sin full reload: “THE BIBLICAL HISTORY IN ORDER”, “Choose an era…”, “EXPLORE ERAS”, “HOME”/“CHANGE ERA”, “BIBLICAL TIMELINE”, “Reference Verse / Scriptures / Related Events”, “Exploring History”, y fechas `BC/AD`; la preferencia se guarda en `localStorage` y cookie `NEXT_LOCALE`, `html lang` cambia a `en`, y al recargar o navegar a `/timeline` permanece en inglés hasta que el usuario vuelva a cambiar a español

#### Scenario: Fallback a español si falta traducción
- **WHEN** una clave no existe en el diccionario `en`
- **THEN** el sistema muestra el valor en `es` y registra un warning en dev, nunca muestra la clave cruda ni rompe el render

### Requirement: Infraestructura i18n tipada y sin deuda
El sistema SHALL proveer infraestructura centralizada tipada para traducciones: diccionarios `src/i18n/dictionaries/{es,en}.ts`, tipo `Locale = 'es' | 'en'`, `I18nContext` con `locale/setLocale/t` y hook `useTranslation()`, y utilidades de formateo, sin introducir dependencia pesada salvo decisión documentada.

#### Scenario: Uso tipado en componentes
- **WHEN** un desarrollador añade un string en `EraSelector.tsx:42` o `TimelineContainer.tsx:395`
- **THEN** lo hace via `t('eras.title')` o similar con autocomplete TS y error de compilación si la clave no existe en ambos diccionarios; no hay strings hardcodeados fuera de los diccionarios (grep `grep -R "BIBLICAL\|INICIO"` en `src` no encuentra literales sueltos)

#### Scenario: SSR e hidratación sin mismatch
- **WHEN** se hace `next build && next start` y se solicita la página
- **THEN** no hay warning de hidratación por locale; el servidor lee `cookie`/`Accept-Language` y el cliente hidrata con el mismo `locale` inicial

### Requirement: Localización de UI estática
El sistema SHALL localizar todos los strings UI estáticos actualmente mezclados.

#### Scenario: Inventario UI 100% localizado
- **WHEN** se audita `src/app/page.tsx:11,22,26`, `src/app/layout.tsx:18`, `src/features/timeline/EraSelector.tsx:42,73`, `src/features/timeline/TimelineCard.tsx:148,159,181`, `src/features/timeline/TimelineContainer.tsx:395,403,434`, `src/features/timeline/TimeScale.tsx:13,23`
- **THEN** cada literal está en ambos diccionarios: hero badge “825 historias…”/“825 stories…”, títulos, botones nav, tooltips Calm Mode, labels TimeScale, y `metadata.title/description` por locale

#### Scenario: Selector accesible y visible
- **WHEN** un usuario navega con teclado o lector de pantalla en cualquier página
- **THEN** encuentra un `LanguageSwitcher` (ej. `ES | EN`) en header/nav con `aria-label`, rol `switch`/`radiogroup`, foco visible, y anuncio `lang` correcto; el cambio es activable por teclado (Enter/Space)

### Requirement: Localización de fechas y eras/categorías
El sistema SHALL localizar formateo de años y nombres de Eras/Categorías.

#### Scenario: Formateo de año por locale
- **WHEN** `TimeScale` renderiza `currentYear = -3899` o `33` con `locale = 'es'` vs `'en'`
- **THEN** muestra `3899 a.C.` / `33 d.C.` en español y `3899 BC` / `33 AD` en inglés; la función `formatYear(year, locale)` es pura y testeada, y `event.date`/`event.dates` se derivan del año si no hay traducción explícita, evitando mezclar “3899 a.C.” con “3899–2969 BC”

#### Scenario: Eras y categorías traducidas
- **WHEN** el selector muestra las 3 eras y 13 categorías en `es`
- **THEN** se ven “ERA DE LOS PATRIARCAS”, “ERA DE ISRAEL”, “ERA DE CRISTO” y “01 - PRIMERA GENERACIÓN”, etc., mapeadas desde el origen inglés (`AGE of PATRIARCHS` / `01 - FIRST GENERATION`) via diccionario de dominio; en `en` se ven los originales en inglés; el mapeo forzado de `TimelineContainer:70-79` respeta el locale

### Requirement: Localización de contenidos de eventos (825 entradas)
El sistema SHALL soportar contenidos de eventos localizables sin mutar `events.json` en disco, con estrategia incremental y fallback.

#### Scenario: Evento renderizado en idioma activo
- **WHEN** `TimelineCard` muestra `event id=1016` (Adam) con `locale=es`
- **THEN** si existe traducción, ve `title="Adán"`, `description` y `fullArticle` en español; si no, ve fallback inglés y un badge discreto “EN” indicando contenido aún no traducido; los campos `scriptures` y `verse` se mantienen como referencia canónica pero su label (“Escrituras”/“Scriptures”) sí está localizado

#### Scenario: API y data layer con negociación de idioma
- **WHEN** se llama `GET /api/events?lang=en` o sin param con `Accept-Language: es`
- **THEN** el endpoint responde con el payload localizado (o con flag `locale` y `fallback`); `TimelineContainer` puede hidratar desde este endpoint o desde import estático envuelto por utilidad `getLocalizedEvents(locale)`

#### Scenario: Proceso de traducción documentado
- **WHEN** un contribuidor quiere añadir traducciones
- **THEN** el README/i18n guide describe dónde editar (`src/i18n/dictionaries/content/es.json` o similar), cómo validar con `bun test` que no faltan claves, y que los 825 eventos pueden traducirse progresivamente sin bloquear release

### Requirement: SEO y metadatos por locale
El sistema SHALL emitir `html lang` dinámico, `metadata` localizada, y `hreflang`/`alternates` si se usan rutas por locale.

#### Scenario: SEO correcto
- **WHEN** un crawler solicita `/` con `Accept-Language: en` o visita `/en` (si aplica)
- **THEN** recibe `lang="en"`, `title`/`description` en inglés y `link rel="alternate" hreflang="es"` apuntando a la versión española, y viceversa

### Requirement: No regresión de funcionalidad timeline
El sistema SHALL preservar el comportamiento existente del timeline tras la localización.

#### Scenario: Interacción intacta tras i18n
- **WHEN** se ejecutan `vitest` y `test:e2e:all` (qa-timeline, qa-hover, qa-eras) en ambos locales
- **THEN** todos pasan: scroll horizontal por rueda/drag/botones, `IntersectionObserver` + `scanClosest`, `TimeScale` sincronizado, navegación a eras, `Calm Mode`, y modales; el cambio de idioma no rompe `containerRef` ni `activeIndexRef` lógica
