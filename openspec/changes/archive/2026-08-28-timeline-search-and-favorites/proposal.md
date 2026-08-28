## Why

El legacy `index.html:23` tenía `search-icon`, `favorites` y `account` con dropdowns, pero la versión Next actual no tiene búsqueda ni favoritos, obligando a scroll manual por 825 eventos. Se necesita búsqueda instantánea por `title/description/verse/category` y favoritos persistidos `localStorage` para flujo de estudio bíblico, manteniendo i18n y sin backend.

## What Changes

- **Búsqueda**: `src/features/search/SearchBar.tsx` (input + debounce 300ms) que filtra `events` en cliente por `title/description/verse/category` con highlight y conteo; integrado en `TimelineContainer` nav (junto a `LanguageSwitcher`) y en `EraSelector` para filtrar eras/periodos. Soporta `es`/`en` (busca en `getLocalizedEvent`).
- **Favoritos**: `src/features/favorites/FavoritesContext.tsx` (`favorites: Set<string>` por `id`, persistido `localStorage('favorites')`), `FavoritesDrawer` (lista con remove, export) y botón estrella `☆/★` en `TimelineCard` y modal. Soporta toggle sin recarga y badge con count.
- **UX**: resultados resaltados scrolleables, `empty state` “Sin resultados”, y filtro por era/categoría opcional. Favoritos se muestran como filtro “Solo favoritos” toggle.
- **Persistencia**: solo `localStorage` (no account), export/import JSON opcional.

## Capabilities

### New Capabilities
- `search`: Búsqueda instantánea y highlight sobre 825 eventos con i18n.
- `favorites`: Favoritos persistidos con drawer y toggle por evento.

### Modified Capabilities
<!-- No modifica i18n spec directamente, solo consume getLocalizedEvent -->

## Impact

- **Código**: `src/features/search/*`, `src/features/favorites/*`, `TimelineContainer.tsx`, `TimelineCard.tsx`, `EraSelector.tsx`, `src/i18n` (consume), tests e2e.
- **Perf**: búsqueda client-side O(n) 825 es trivial (<5ms); debounce evita jank.
- **Breaking**: ninguno; feature flag `NEXT_PUBLIC_SEARCH=1` permite preview.
