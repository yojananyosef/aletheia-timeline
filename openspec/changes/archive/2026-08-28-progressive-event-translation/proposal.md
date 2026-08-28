## Why

Los 825 eventos de `src/data/events.json` están en inglés (`title`, `description`, `fullArticle`) salvo 3 ejemplos ya traducidos (`Adán`, `Caín`, `Abel` en `src/i18n/content.ts`). La infraestructura i18n ya soporta fallback con badge `EN`, pero el contenido real sigue mayoritariamente en inglés, rompiendo el requisito “español por defecto completo”. Se necesita pipeline que permita traducir los 825 de forma progresiva, sin bloquear releases, con control de cobertura y calidad, y sin mutar el JSON fuente.

## What Changes

- **Diccionarios de contenido por locale**: mover `contentEs` inline en `src/i18n/content.ts` a `src/i18n/content/es.json` y `en.json` (o `src/i18n/content/{es,en}.json`) con script de generación y lazy `import()` para no inflar bundle. Estructura `id/slug -> {title, description, fullArticle}`.
- **Script MT + curación**: `scripts/translate-events.mjs` (Node, batch 50, reintentos, checkpoint) que usa LLM/API (o `google-translate` offline) para generar borrador `es.json` desde `events.json`, preservando HTML de `fullArticle` y `verse` canónico. Salida marcada `status: "draft"` vs `"reviewed"`.
- **Validador de cobertura**: `scripts/validate-i18n.mjs` + `npm run i18n:coverage` que reporta `total 825 / translated 3 (0.3%) / draft X / missing Y` y falla CI si `category/era` faltan o si `es.json` no tiene claves esperadas. Integrado en `bun test` o `pre-commit`.
- **Helpers actualizados**: `src/i18n/content.ts` pasa a cargar JSON (dinámico o build-time) y expone `getLocalizedEvent`, `hasTranslation`, `getTranslationCoverage`; mantiene API actual para no romper `TimelineCard`/`TimeScale`.
- **Proceso documentado**: sección `README.md#i18n` ampliada con “Cómo traducir 10 eventos”, comando `bun run i18n:translate --limit 50 --review`, y guía de reemplazo manual 1 a 1.

## Capabilities

### New Capabilities
- `content-translation`: Pipeline de traducción progresiva de los 825 eventos (diccionarios por locale, script MT, validador de cobertura y helpers).

### Modified Capabilities
- `i18n`: Extiende el requisito de localización de contenidos (antes solo skeleton con 3 ejemplos, ahora flujo completo con cobertura medible y fallback).

## Impact

- **Código**: `src/i18n/content.ts`, nuevo `src/i18n/content/{es,en}.json`, `scripts/translate-events.mjs`, `scripts/validate-i18n.mjs`, `package.json` scripts `i18n:translate`, `i18n:coverage`, `README.md`, `openspec/specs/i18n`, nuevo `openspec/specs/content-translation`.
- **Datos**: No se muta `events.json`; se añade capa `es.json` (~1.5 MB si se traduce todo, lazy).
- **CI/Build**: `bun run build` y `bunx vitest` deben incluir check de cobertura; bundle crece solo si se carga `es.json` (lazy mitiga).
- **Riesgo**: traducciones automáticas de calidad media → mitigación con flag `draft` + revisión humana antes de `reviewed`.
