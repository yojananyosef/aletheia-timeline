## 1. Setup y Análisis Final

- [ ] 1.1 Auditar exhaustivamente `src/**/*.{tsx,ts}` + `events.json` para inventario completo de strings mezclados (grep report ya hecho) y documentar hallazgos en `openspec/changes/.../audit.md` o comentario en PR
- [ ] 1.2 Definir `src/i18n/config.ts` (`Locale = 'es'|'en'`, `defaultLocale='es'`, `locales`, helpers `isValidLocale`, `getLocaleFromCookie`) y `src/i18n/utils.ts` skeleton (`formatYear`, `formatDateRange`, `translateEra`, `translateCategory`)
- [ ] 1.3 Crear `src/i18n/dictionaries/es.ts` y `en.ts` tipados con estructura inicial (ver sección 2) y `src/i18n/context.tsx` (`I18nProvider`, `useTranslation`, persistencia `localStorage`+`cookie`, sync `document.documentElement.lang`)

## 2. Documentación Completa (project-docs)

- [ ] 2.1 Reescribir `README.md` completo en español (con badge idioma `ES | EN` link), secciones: descripción/origen, demo, funcionalidades (mapeadas a `TimelineContainer:521`, `EraSelector:91`, etc.), stack real verificado vs `package.json`, arquitectura Screaming + App Router + `src/` tree, modelo `events.json` con ejemplo JSON, NAAS v2.1 tokens, accesibilidad WCAG 2.2 AA, instalación (`bun install/dev/build`), testing (Vitest + Playwright), guía i18n, contribución y licencia
- [ ] 2.2 Actualizar `DOCUMENTATION.md`: añadir banner de deprecación legacy y redirigir a nuevo README, o alinear contenido (quitar Prisma/Next14) y mantener como `docs/architecture.md` si se prefiere conservar
- [ ] 2.3 Añadir sección README “Estructura de Datos” con tabla de campos `events.json` y ejemplo `Adam (id:1016)`, y nota sobre `images/videos` legacy vacíos
- [ ] 2.4 Validar README: `bun run build` + `bun test` pasan tras doc-only changes, y `grep -i "prisma"` no encuentra referencias no marcadas como histórico

## 3. Infra i18n Core + Layout

- [ ] 3.1 Integrar `I18nProvider` en `src/app/layout.tsx`: leer `cookie NEXT_LOCALE` server-side (`cookies()`), pasar `initialLocale` a provider, envolver `<html lang={locale}>` dinámico y `<body>`, implementar `generateMetadata()` por locale usando `dictionaries[locale].metadata`
- [ ] 3.2 Crear `src/i18n/LanguageSwitcher.tsx` accesible (`role="group"`, `aria-label="Seleccionar idioma"`, botones `ES`/`EN` con `aria-pressed`, `aria-current`, foco visible, atajo teclado), integrado en `TimelineContainer` nav junto a `INICIO/HOME` y en home hero si aplica
- [ ] 3.3 Implementar persistencia completa: `setLocale` escribe `localStorage('locale')`, `document.cookie='NEXT_LOCALE=...'`, `document.documentElement.lang`, y dispara evento para TimeScale; asegurar sin hydration mismatch (server cookie = client initial)

## 4. Localización UI Estática

- [ ] 4.1 Localizar `src/app/page.tsx`: hero badge “825 historias…” / “825 stories…”, título “LA HISTORIA BÍBLICA EN ORDEN”, descripción, CTA “EXPLORAR ERAS”/“EXPLORE ERAS” via `t('home.*')`
- [ ] 4.2 Localizar `src/features/timeline/EraSelector.tsx`: título `BIBLICAL TIMELINE` → `t('eras.title')` (`“LÍNEA DE TIEMPO BÍBLICA”` / “BIBLICAL TIMELINE”), descripciones de eras via `translateEra`, label periodos “Periodos” y sufijos categorías traducidas
- [ ] 4.3 Localizar `src/features/timeline/TimelineCard.tsx`: labels modal `Versículo de Referencia`/`Reference Verse`, `Escrituras`/`Scriptures`, `Eventos Relacionados`/`Related Events`, fallback `imageUrl` alt, y `category` traducida (`t('categories.*')`)
- [ ] 4.4 Localizar `src/features/timeline/TimelineContainer.tsx`: nav “INICIO”/“HOME”, “CAMBIAR ERA”/“CHANGE ERA”, tooltips `Activar Modo Calma`/`Enable Calm Mode` + `Salir`/`Exit`, `aria-label` scroll, y decor `HISTORIA`/`HISTORY`
- [ ] 4.5 Localizar `src/features/timeline/TimeScale.tsx`: `formatYear(year, locale)` con `a.C./d.C.` vs `BC/AD`, label `era` traducida y fallback `t('timeline.exploringHistory')` (“Explorando la Historia”/“Exploring History”)
- [ ] 4.6 Verificar 0 strings hardcodeados restantes: `grep -R 'BIBLICAL\|INICIO\|Exploring History\|Versículo' src --include='*.tsx'` debe retornar solo comentarios o 0 tras migración; añadir fix para `eraDescription` forzada en `TimelineContainer:70-79` respetando locale

## 5. Localización de Datos (825 eventos)

- [ ] 5.1 Crear `src/i18n/content/es.json` / `en.json` skeleton + `src/i18n/content.ts` helpers (`getLocalizedEvent`, `localizeEvents`, `hasTranslation`, cobertura), con fallback a `en` si falta traducción y badge “EN” opcional en `TimelineCard`
- [ ] 5.2 Implementar `translateEra`/`translateCategory` mappings completos para 3 eras + 14 categorías (incluir typo `12 - REFORMATION` y `12 - THE REFORMATION`) validados por script `scripts/validate-i18n.mjs` que escanea `events.json`
- [ ] 5.3 Implementar `formatDateRange` y util para `event.date`/`dates` (reemplazo `BC→a.C.` en `es`, reverso en `en`) y test unitario
- [ ] 5.4 Opcional API: actualizar `src/app/api/events/route.ts` para aceptar `?lang=es|en` y `Accept-Language`, retornar payload localizado con helper server-side, fallback `es` si sin param
- [ ] 5.5 Poblar traducciones iniciales prioritarias (mín. 10 eventos P0: Adam, Cain, Abel, Noah, Flood, Abraham, Moses, David, Jesus birth, Revelation) como ejemplo real para validar flujo

## 6. Testing y Validación

- [ ] 6.1 Actualizar `src/test/TimelineCard.test.tsx`: envolver con `I18nProvider`, parametrizar `it.each(['es','en'])` verificando `Versículo de Referencia` vs `Reference Verse`, y corregir `data-aida` expectations (actual: `attention`+`interest` solo, no `desire`/`action`)
- [ ] 6.2 Añadir `src/test/i18n.test.tsx` para `formatYear`, `translateEra/Category`, `getLocalizedEvent` fallback, y `LanguageSwitcher` aria
- [ ] 6.3 Actualizar e2e `tests/e2e/qa-timeline.mjs` + `qa-eras.mjs` para ejecutar en ambos locales: `goto('http://localhost:3000/timeline?lang=es')`, switch a `en`, assert `document.documentElement.lang`, `TimeScale` year format, y que scroll/interacción no regresa; añadir `qa-i18n.mjs`
- [ ] 6.4 Ejecutar `bun test && bun run test:e2e:all` en CI local y capturar screenshot con ambos idiomas (`/tmp/qa-i18n-es.png`, `-en.png`)

## 7. Pulido, SEO y Cierre

- [ ] 7.1 Implementar `generateMetadata` localizado y `<link rel="alternate" hreflang="es|en">` en `layout.tsx`, test con `curl -H "Accept-Language: en"`
- [ ] 7.2 Añadir `eslint` rule o `grep` CI para prevenir strings hardcodeados fuera de `src/i18n` y documentar `CONTRIBUTING` snippet sobre cómo añadir nueva clave en ambos `es.ts`/`en.ts`
- [ ] 7.3 Ejecutar `openspec validate "complete-docs-and-i18n-spanish-default" --strict` y asegurar que `bun run build` sin warnings de i18n; actualizar `openspec/specs` si hace falta delta
- [ ] 7.4 Preparar PR/commit con `git status` limpio, `git diff` revisado, mensaje convencional `feat(i18n): español por defecto + inglés secundario + README completo`

