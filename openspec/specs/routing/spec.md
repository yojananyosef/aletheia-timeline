# routing Specification

## Purpose
Provee URLs explícitas por idioma para SEO, sharing y metadata por segmento, sin romper la persistencia por cookie.

## Requirements

### Requirement: Rutas por locale y middleware
El sistema SHALL exponer `/{locale}` donde `locale` ∈ `es|en` y `middleware` SHALL negociar y persistir locale.

#### Scenario: Navegación sin locale redirige
- **WHEN** usuario visita `/` o `/timeline` sin `/{locale}`
- **THEN** `middleware` 307 redirige a `/${locale}/` donde `locale` = `?lang` si válido, sino `NEXT_LOCALE` cookie, sino `Accept-Language`, sino `es`

#### Scenario: Cambio de idioma vía Switcher
- **WHEN** usuario en `/es/timeline` hace click `EN`
- **THEN** `LanguageSwitcher` hace `router.push('/en/timeline')` y `middleware` setea `NEXT_LOCALE=en` (180d) sin full reload

### Requirement: Metadata y hreflang por segmento
El sistema SHALL generar `html lang` y `metadata` por `params.locale` y emitir `hreflang`.

#### Scenario: SEO por locale
- **WHEN** crawler pide `/en/timeline`
- **THEN** recibe `html lang="en"`, `title`/`description` en inglés, `link rel="alternate" hreflang="es" href="/es/timeline"` y `canonical`

### Requirement: Compatibilidad query y cookie
El sistema SHALL mantener `?lang=es|en` y cookie como fallback durante 6 meses.

#### Scenario: Link legacy
- **WHEN** usuario visita `/timeline?lang=en`
- **THEN** `middleware` redirige 307 a `/en/timeline` y setea cookie
