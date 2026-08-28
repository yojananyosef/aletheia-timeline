## Context

Actualmente `src/i18n/content.ts:1` tiene 3 overrides inline (`Adán`, `Caín`, `Abel`). Para 825 se necesita almacenamiento externo, lazy y validable, sin mutar `events.json`. Ver `proposal.md`.

## Goals / Non-Goals

**Goals:** mover `contentEs` a JSON lazy, script MT batch, validador cobertura, mantener compat API.
**Non-Goals:** traductor humano masivo en este PR; CMS externo; traducción de imágenes.

## Decisions

**D1: JSON por locale vs TS inline** — JSON permite edición sin recompilar TS y es más fácil para MT. Se elige `src/i18n/content/es.json` (objeto `id->override`) + wrapper TS que hace `import()` dinámico en `getLocalizedEvent`. Fallback si JSON no cargado: usar `events.json` inglés. Alternativa TS generada incrementaría bundle.

**D2: Script MT** — Node `scripts/translate-events.mjs` usa provider configurable (OpenAI/Muse/Google). Batch 50, delay 1s, checkpoint `scripts/.translate-checkpoint.json`. Preserva HTML: traduce solo text nodes via `htmlparser2` o envía HTML y valida que tags se preserven. Coste: ~825*~500 tokens ~ $5-10 con gpt-4o-mini.

**D3: Lazy vs bundle-time** — Para no penalizar TTI, `es.json` se carga con `import()` una vez en `I18nProvider` o primer `getLocalizedEvent`. Sibundle supera 300kB, se code-split por era (3 chunks). Alternativa bundle-time simplifica SSR pero aumenta JS inicial 1.5 MB.

**D4: Estado draft/reviewed** — Cada entrada `{"title": "...", "_status": "draft"|"reviewed"}`. `validate-i18n` cuenta separados. `TimelineCard` podría mostrar badge distinto para draft, pero por ahora igual que fallback (no bloquear).

## Risks / Trade-offs

- **HTML roto por MT** → Mitigación: post-validate con `html-validate` y diff tag count.
- **Bundle grande** → lazy + chunk por era.
- **Calidad MT media** → flag draft + revisión humana obligatoria antes de merge a `main` para >90% coverage.

## Migration Plan

1. Extraer `contentEs` actual a `src/i18n/content/es.json` (3 entradas).
2. Refactor `content.ts` para `import()` lazy con cache y fallback sync.
3. Añadir scripts + `package.json` scripts + `README`.
4. Generar batch 50 draft como PoC, validar `i18n:coverage`.

## Open Questions

- ¿Proveedor MT preferido (OpenAI vs local)? Diferido, script configurable por env `TRANSLATE_PROVIDER`.
