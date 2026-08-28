# Prompt para Agente — Completar yojananyosef/biblical-timeline (SOLO DATOS TEXTUALES, placeholders para imágenes)

## Contexto
Trabajas en `yojananyosef/biblical-timeline` (Next.js 16 + React 19 + Tailwind 3 + Bun). El `src/data/events.json` actual tiene `825` eventos simplificados. El origen real es `offline/data3.xml` (825 RECORDs) ya transformado a JSON completo. **No toques estructura ni estilos** — solo completa datos faltantes.

## Datos completos (placeholders) — ya generados
**Archivo**: `yojana_complete_placeholders.json` (2.1M, 825 eventos) — copiar a `src/data/events.json`

Cada evento mantiene los 11 campos originales **+ añade solo datos textuales**, con `imageUrl: ""` (placeholder vacío) y `images:[]`/`videos:[]` vacíos para que las pongas una a una luego:

- `slug: string` + `period: "1".."13"` + `dates: "3899–2969 BC"` + `row/startdate/enddate` (posicionamiento)
- `scriptures: [{reference, verses:[{number,line}]}]` (698/825, vs 1 `verse` string)
- `related: [{slug,title}]` (616/825)
- `imageUrl: ""` (placeholder vacío) + `images:[]` + `videos:[]` (vacíos a propósito)

**Compatibilidad**: Mantén los 11 campos originales — añade `scriptures`/`related` como opcionales. `verse` se mantiene como `scriptures[0].reference` fallback. `imageUrl` ahora es `""` placeholder, no se usa hasta que lo llenes.

## Tareas precisas (solo datos textuales)

### 1. Datos
- [ ] Reemplaza `src/data/events.json` con `yojana_complete_placeholders.json` (825, 2.1M) — verifica `jq length` = 825
- [ ] Si existe `src/app/api/events/route.ts`, asegúrate que devuelva el JSON completo

### 2. Tipos
- [ ] Extiende `interface BiblicalEvent` en `TimelineContainer.tsx` y `TimelineCard.tsx`:
  ```ts
  slug?: string; period?: string; dates?: string; scriptures?: {reference:string; verses:{number:string;line:string}[]}[]; related?: {slug:string;title:string}[]; row?:number; imageUrl: string; // ahora "" placeholder
  ```

### 3. TimelineCard — completar solo con texto (sin tocar estilos ni imágenes)
- **Mantén** `className`/`motion`/`AIDA` (`shadow-hard`, `border-structure`)
- **Añade** en `section data-aida="interest"` (después de `description`):
  - `scriptures` si existe: lista hasta 2 referencias `reference` + `verses[0].line` (truncate, `text-xs`)
  - `related` si existe: chips `→ slug` (`text-[10px]`)
- **Modal**: muestra `fullArticle` + `verse` (ya existe). **Añade** secciones `Scriptures` (verses completos) y `Related` (links). **No añadas** `images`/`videos` — deja `imageUrl` vacío, el `img` existente mostrará placeholder/broken que luego reemplazarás.
- **No toques** `public/media` ni `imageUrl` — queda `""` hasta que lo llenes manualmente.

### 4. Verificación
- `bun install` + `bun run build` OK
- `bun run dev` → `/timeline` 825 sin 404, `TimelineCard` muestra `scriptures`/`related` donde hay, `imageUrl` vacío no rompe layout
- `npm run test` pasa si existe

## Restricciones
- **Sin media**: `images:[]`, `videos:[]`, `imageUrl:""` placeholder — tú pondrás imágenes una a una luego
- **Free deps**: no añadas `flowplayer`/`jquery`
- **Clean code**: `utils` para `stripHtml`

## Entregable
- PR con `src/data/events.json` (825 completos con placeholders) + `TimelineCard.tsx` con `scriptures`/`related`
