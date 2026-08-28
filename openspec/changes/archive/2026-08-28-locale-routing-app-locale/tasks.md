## 1. Routing y middleware

- [ ] 1.1 Crear `src/app/[locale]/layout.tsx` con `generateStaticParams` `['es','en']`, `generateMetadata({params})` y `I18nProvider`; mover `src/app/page.tsx` y `timeline/page.tsx` a `[locale]`
- [ ] 1.2 Añadir `src/middleware.ts` con negociación `NEXT_LOCALE`/`Accept-Language`/`?lang` y `matcher` excluyendo `api/_next/images`
- [ ] 1.3 Actualizar `LanguageSwitcher` para `router.push('/{locale}/...')` y fallback `?lang` compat

## 2. SEO y tests

- [ ] 2.1 Verificar `html lang`, `hreflang` y `canonical` por locale con `curl -H "Accept-Language: en" /en/timeline`
- [ ] 2.2 Actualizar e2e `qa-timeline.mjs` para visitar `/{locale}/timeline` y chequear redirect sin locale
- [ ] 2.3 `bun run build` genera `/es` y `/en` sin errores de `dynamicParams`

## 3. Cierre

- [ ] 3.1 Actualizar `README.md` con nuevas rutas y compat `?lang`
- [ ] 3.2 `openspec validate --strict` y archivar
