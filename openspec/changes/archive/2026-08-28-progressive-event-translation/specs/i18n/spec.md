## MODIFIED Requirements

### Requirement: Localización de contenidos de eventos (825 entradas)
El sistema SHALL soportar contenidos de eventos localizables sin mutar `events.json` en disco, con estrategia incremental y fallback, ahora con pipeline y cobertura medible.

#### Scenario: Evento renderizado en idioma activo
- **WHEN** `TimelineCard` muestra `event id=1016` (Adam) con `locale=es`
- **THEN** si existe traducción en `src/i18n/content/es.json` con `_status` `draft` o `reviewed`, ve `title="Adán"` y `description`/`fullArticle` en español; si no, fallback inglés con badge `EN`

#### Scenario: API y data layer con negociación de idioma
- **WHEN** se llama `GET /api/events?lang=es` con `es.json` cargado
- **THEN** el endpoint retorna payload donde `title/description/fullArticle` provienen de `es.json` si existen, manteniendo `verse` canónico

#### Scenario: Proceso de traducción documentado
- **WHEN** un contribuidor quiere añadir 10 traducciones
- **THEN** `README.md#i18n` describe `bun run i18n:translate --limit 10`, edición de `src/i18n/content/es.json`, `bun run i18n:coverage` y cómo promover de `draft` a `reviewed` sin requerir traducir los 825 de golpe
