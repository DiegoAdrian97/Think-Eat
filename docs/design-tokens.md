# Design tokens (relevados del código, nov 2026)

Fuente de verdad: `frontend/src/theme.js` (MUI, modo claro). Paleta "heladera" exportada como `colores`. Sin archivos CSS: todo es `sx`. Conteos de uso aproximados.

## Color (`colores.*`)
| Token | Valor | Rol MUI |
|---|---|---|
| escarcha | `#EEF3F0` | background.default, `theme-color` |
| superficie | `#FFFFFF` | background.paper, inputs |
| albahaca | `#2E5E4E` | primary.main |
| albahacaOscura | `#234A3D` | primary.dark, hover |
| salvia | `#A9C4B5` | primary.light, borde hover |
| salviaClara | `#DCE8E1` | toggle seleccionado |
| yema | `#E9C46A` | secondary.main |
| yemaClara | `#FBF1D6` | `::selection`, etiquetas |
| grafito | `#22302B` | text.primary, tooltip |
| gris | `#5E6E67` | text.secondary |
| linea | `#D5E0DA` | divider, bordes |
| falta | `#B4654A` | error.main (ingrediente que falta) |

Sombras: `0 18px 50px rgba(34,48,43,0.14)` (autocomplete), `0 8px 22px alpha(albahaca, 0.28)` (botón hover).

## Tipografía
- Display: `"Bricolage Grotesque Variable", "Figtree Variable", system-ui, sans-serif` (h1–h5).
- Cuerpo: `"Figtree Variable", system-ui, -apple-system, "Segoe UI", sans-serif`.
- Escala modular 1.25 sobre 16px: h1 `clamp(2.4rem, 5.5vw, 3.9rem)` 700 · h2 `clamp(1.75rem, 3.2vw, 2.45rem)` 650 · h3 1.56rem 650 · h4 1.25rem 600 · h5 1.06rem 600 · body1 1rem · body2 0.92rem · caption 0.8rem · button 600.
- Pesos en `sx`: 600 (14), 700 (6), 500 (3).

## Espaciado (unidades MUI de 8px)
- gap: 1 (11), 1.5 (8), 2 / 0.5 (4), 1.25 (2).
- márgenes: mb 2 (7), 1.5 / 1 (6), 3 / mt 3 (4), 0.5 (5).
- padding: px 3 (5), p 1.5 (4), px 1.5 / 1 (3), py 1 / 0.75 / 0.25 (2).
- Botón: `paddingInline: 20`, grande `paddingBlock: 12, paddingInline: 28`. Toggle `paddingInline: 14`.

## Radios
- Base `shape.borderRadius: 14`.
- Botón 999 (pill) · pastillas en `sx` 999 · input 12 · autocomplete 14 (opción 10) · tooltip 8 · avatar/íconos `'50%'`.
- En `sx`: `'16px'` (5), `'14px'` (5), `'12px'` (4), `'20px'`, `'24px'`, `'28px'`, `'18px'`, `'10px'`, tarjeta destacada `'26px'`.

## Movimiento
- `easing.easeOut: cubic-bezier(0.22, 1, 0.36, 1)`; botón `scale(0.97)` al presionar; `prefers-reduced-motion` desactiva animaciones.
