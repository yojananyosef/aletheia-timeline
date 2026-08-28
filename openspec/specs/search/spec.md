# search Specification

## Purpose
Permite encontrar eventos por texto sin scroll manual, con soporte i18n y highlight.

## Requirements

### Requirement: Búsqueda instantánea
El sistema SHALL filtrar eventos por query en `title`, `description`, `verse`, `category` (usando `getLocalizedEvent` para idioma activo) con debounce y highlight.

#### Scenario: Query básica
- **WHEN** usuario escribe “Noé” en `SearchBar` (locale es)
- **THEN** lista muestra solo eventos con “Noé” en `title`/`description`/`verse`/`category` traducida, con highlight y `count: X`

#### Scenario: Empty y clear
- **WHEN** query no matchea
- **THEN** muestra “Sin resultados” y botón clear; al borrar, restaura 825

### Requirement: Integración en timeline y eras
El sistema SHALL mostrar búsqueda en `TimelineContainer` nav y filtrar `EraSelector` eras.

#### Scenario: Filtro por era
- **WHEN** búsqueda activa filtra eras
- **THEN** `EraSelector` muestra solo eras/categorías con matches, manteniendo `LanguageSwitcher`
