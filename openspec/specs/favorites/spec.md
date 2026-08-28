# favorites Specification

## Purpose
Permite guardar eventos para estudio posterior sin backend, persistiendo en local.

## Requirements

### Requirement: Toggle favorito por evento
El sistema SHALL permitir marcar/desmarcar favorito por `id` con estrella `☆/★` en `TimelineCard` y modal, persistido en `localStorage`.

#### Scenario: Toggle y persistencia
- **WHEN** usuario click estrella en `TimelineCard id=1016`
- **THEN** `favorites` set contiene `1016`, `localStorage('favorites')` se actualiza, y al recargar sigue marcado

#### Scenario: Drawer y filtro
- **WHEN** usuario abre `FavoritesDrawer` o activa “Solo favoritos”
- **THEN** ve lista de favoritos con remove y el timeline filtra solo favoritos; si vacío, muestra “Sin favoritos”
