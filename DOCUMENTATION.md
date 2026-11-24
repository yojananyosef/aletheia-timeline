# DOCUMENTATION — Nota de vigencia

> **⚠️ Fuente de verdad: `README.md`**
>
> Este archivo se conserva por histórico. La documentación **completa, verificada contra `package.json` y `src/`**, está en [`README.md`](./README.md). Lo que sigue queda como referencia del diseño NAAS v2.1, pero corrige obsolescencias detectadas en el análisis del 2026-08-28.

---

## Correcciones respecto a versión previa (2025)

| Antes (obsoleto) | Ahora (verificado) |
|------------------|---------------------|
| Next.js 14 | **Next.js 16.3.3** (`package.json:18`) |
| SQLite + Prisma ORM | **No hay DB** — fuente es `src/data/events.json` (825 eventos). No existe `prisma/` ni `lib/prisma`. |
| `src/components`, `src/lib` | No existen — el dominio vive en `src/features/timeline` y `src/app` (App Router). |
| Pasos `bunx prisma db push` / `bun prisma/seed.ts` | **Eliminar** — basta `bun install && bun dev`. |

Si necesitas la descripción legacy completa, consulta el historial `git log --follow DOCUMENTATION.md`.

---

# Aletheia Timeline — Timeline Bíblico Interactivo (vigente)

Este proyecto es un timeline bíblico interactivo construido con **Next.js 16**, siguiendo la arquitectura **Screaming Architecture** y el sistema de diseño **NAAS v2.1** (Neo-AIDA Accessible System). Ver `README.md` para instrucciones de instalación, stack exacto y modelo de datos.

## 🚀 Tecnologías (verificadas)

- **Framework:** Next.js 16.3.3 (App Router)
- **Lenguaje:** TypeScript 5.9
- **Estilos:** Tailwind CSS 3.4 (Neobrutalismo) + `src/styles/globals.css`
- **Datos:** `src/data/events.json` (825 eventos) consumidos vía `src/app/api/events/route.ts`
- **Animaciones:** Framer Motion 11.18
- **Iconos:** Lucide React 0.344
- **Testing:** Vitest 1.6 + React Testing Library 14 + jsdom 24 + Playwright 1.62
- **Runtime:** Bun 1.3
- **i18n:** Infra custom `src/i18n` con `es` por defecto, `en` secundario (ver `README.md` sección i18n)

## 🏗️ Arquitectura: Screaming Architecture

La estructura refleja la intención del sistema:

- `src/features/timeline`: Dominio timeline (`TimelineContainer`, `EraSelector`, `TimelineCard`, `TimeScale`).
- `src/i18n`: Diccionarios `es`/`en`, `I18nProvider`, `LanguageSwitcher`, utils de fecha/era.
- `src/app`: Rutas y layouts de Next.js (`layout.tsx` con `I18nProvider` y metadata por locale).
- `src/data`: `events.json` + API route.
- `src/styles`: Tokens NAAS.

Ver `README.md` → Arquitectura para árbol completo.

## 🎨 Sistema de Diseño: NAAS v2.1

Implementa jerarquía cognitiva AIDA:

1. **Attention:** Ganchos visuales masivos (hero Home, fechas en `bg-intent-action`).
2. **Interest:** Bloques de información clara (cards con `data-aida="interest"`).
3. **Desire:** Elementos de confianza (modal con artículo + escrituras).
4. **Action:** CTA primario (`data-cta="primary"`) con feedback táctil.

### Tokens Cognitivos (`src/styles/globals.css:5`)

- `--intent-action`: #FFD23F (Amarillo) — conversiones.
- `--intent-attention`: #8850FF (Violeta) — ganchos.
- `--bg-canvas`: #f5f5f0 (papel ahumado anti-Irlen).
- `--text-main`: #1a1a18 (16.5:1 AAA).
- `--shadow-hard`: 4px 4px 0 #1a1a18.

## 🛠️ Instalación y Ejecución (corregido)

1. **Instalar dependencias:**
   ```bash
   bun install
   ```
2. **Ejecutar en desarrollo:**
   ```bash
   bun dev
   # http://localhost:3000  y  http://localhost:3000/timeline
   ```
3. **Build producción:**
   ```bash
   bun run build && bun start
   ```
4. **Tests:**
   ```bash
   bun test
   bun run test:e2e:all
   ```

No hay paso de base de datos.

## ♿ Accesibilidad

- WCAG 2.2 AA, navegación por teclado, `data-aida` para auditoría, contraste AAA, `prefers-reduced-motion`, `LanguageSwitcher` con `aria-pressed`.

---

*Última verificación: 2026-08-28 — ver `openspec/changes/complete-docs-and-i18n-spanish-default` para spec/design del cambio docs+i18n.*
