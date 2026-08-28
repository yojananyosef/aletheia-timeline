## 1. Favoritos

- [ ] 1.1 Crear `src/features/favorites/FavoritesContext.tsx` con `Set<string>` + `localStorage` sync + hook `useFavorites`
- [ ] 1.2 Añadir botón estrella en `TimelineCard` y modal, y `FavoritesDrawer` con lista/remove/count

## 2. Búsqueda

- [ ] 2.1 Crear `src/features/search/SearchBar.tsx` con debounce 300ms, highlight `<mark>`, y filtro por `title/description/verse/category` (usa `getLocalizedEvent`)
- [ ] 2.2 Integrar `SearchBar` en `TimelineContainer` nav y filtrar `events`Memo; integrar en `EraSelector` para ocultar eras sin matches; añadir `empty state`

## 3. Tests y cierre

- [ ] 3.1 `src/test/search.test.tsx` y `favorites.test.tsx` + e2e `qa-search.mjs`
- [ ] 3.2 `openspec validate --strict` y `bun run build`
