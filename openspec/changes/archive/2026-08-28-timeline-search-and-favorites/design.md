## Context

Actualmente no hay búsqueda ni favoritos; legacy lo tenía en `index.html`. Se añade sin backend. Ver proposal.

## Goals / Non-Goals

Goals: búsqueda client instantánea, favoritos local. Non-Goals: backend account, fuzzy search server.

## Decisions

**D1: Client filtering vs server** — Client O(n) 825 <5ms, más simple que API. Se usa `useMemo` con `events` ya cargados y `getLocalizedEvent` para i18n.

**D2: Favoritos storage** — `localStorage('favorites')` JSON array `id[]`. Context `FavoritesContext` con `Set`. No cookies. Export JSON opcional. Alternativa `IndexedDB` overkill.

**D3: Highlight** — `dangerouslySetInnerHTML` con `<mark>` para matches, escapando HTML. Debounce 300ms.

## Risks / Trade-offs

- **Large highlight HTML** → mitigación: solo highlight en lista filtrada, no en 825 render completo.
- **localStorage quota** → 825 ids ~ 10kB, ok.

## Migration Plan

1. Crear `FavoritesContext` + `SearchBar`.
2. Integrar en `TimelineContainer` y `EraSelector`.
3. Añadir tests e2e `qa-search.mjs`.

## Open Questions

- ¿Export/import JSON necesario en v1? Diferido como optional.
