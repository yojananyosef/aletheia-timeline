## 1. Infra contenido

- [ ] 1.1 Extraer `contentEs` inline de `src/i18n/content.ts:10` a `src/i18n/content/es.json` (3 entradas) y crear `en.json` vacío; actualizar `content.ts` para soportar carga JSON lazy con fallback sync y cache
- [ ] 1.2 Añadir `scripts/translate-events.mjs` (batch, checkpoint, preserva HTML) + `scripts/validate-i18n.mjs` (valida claves vs `events.json`, reporta coverage draft/reviewed)
- [ ] 1.3 Añadir `package.json` scripts `i18n:translate` y `i18n:coverage`, y documentar en `README.md#i18n`

## 2. Pipeline y validación

- [ ] 2.1 Generar batch 50 draft con script (mock o real) y verificar `getLocalizedEvent` resuelve correctamente en `TimelineCard`
- [ ] 2.2 Integrar `validate-i18n` en CI (`bun run i18n:coverage` en `pre-commit` o `vitest` setup) y asegurar que `bunx vitest` sigue 13/13
- [ ] 2.3 Actualizar `src/app/api/events/route.ts:20` para leer desde `es.json` cuando `locale=es` (reusa `getLocalizedEvent` server-side)

## 3. Documentación y cierre

- [ ] 3.1 Ampliar `README.md` con guía “Cómo traducir 10 eventos” y badge de cobertura
- [ ] 3.2 Ejecutar `openspec validate --strict` y `bun run build` sin errores
- [ ] 3.3 Archivar change y medir cobertura inicial

