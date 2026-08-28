# content-translation Specification

## Purpose
Permite traducir los 825 eventos de forma progresiva y medible sin bloquear releases, con pipeline automatizado y validación de cobertura.

## Requirements

### Requirement: Diccionarios de contenido por locale
El sistema SHALL almacenar traducciones de eventos fuera de `events.json` en `src/i18n/content/es.json` y `en.json`, con carga lazy y tipado.

#### Scenario: Carga no bloqueante
- **WHEN** `TimelineCard` necesita `getLocalizedEvent(id=1016, locale=es)`
- **THEN** el helper resuelve desde `es.json` (si `import()` ya cargado) o fallback a `events.json` en inglés sin bloquear el render inicial; el bundle inicial no incluye los 825 traducidos

#### Scenario: Estructura y validación
- **WHEN** se valida `es.json` con `scripts/validate-i18n.mjs`
- **THEN** cada clave es `id` o `slug` existente en `events.json` y cada valor contiene al menos `title` y `description`; claves huérfanas o duplicadas causan error

### Requirement: Pipeline MT con revisión humana
El sistema SHALL proveer `scripts/translate-events.mjs` que genera borradores `es.json` en batches y marca estado.

#### Scenario: Generación batch
- **WHEN** un contribuidor ejecuta `bun run i18n:translate --limit 50`
- **THEN** el script traduce 50 eventos no traducidos (usa `title/description/fullArticle`), preserva HTML y `verse`, escribe `es.json` con `{"title":"Adán","_status":"draft"}`, y reanuda desde checkpoint si se interrumpe

#### Scenario: Promoción a revisado
- **WHEN** un revisor edita `es.json` y marca `_status":"reviewed"` para `id=1016`
- **THEN** `validate-i18n` considera ese evento como “revisado” y `getTranslationCoverage` lo cuenta separado de `draft`

### Requirement: Cobertura medible y CI gate
El sistema SHALL exponer cobertura y fallar CI si faltan claves críticas.

#### Scenario: Reporte de cobertura
- **WHEN** se ejecuta `bun run i18n:coverage`
- **THEN** imprime `Translated: 45/825 (5.4%) draft: 10 reviewed: 35` y lista `missing` por categoría; exit 1 si `translated < 10` en `main` o si faltan `category/era` translations

### Requirement: Helpers mantienen compatibilidad
El sistema SHALL mantener API de `src/i18n/content.ts` sin breaking changes.

#### Scenario: Compatibilidad TimelineCard
- **WHEN** `TimelineCard` llama `getLocalizedEvent(event, locale)` tras migración a JSON
- **THEN** recibe misma forma `{title,description,fullArticle,_fallback,_locale}` que antes, sin necesidad de cambiar props
