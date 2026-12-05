# Think&Eat — sugiere comidas argentinas según lo que hay en la heladera

Responder en español rioplatense, corto. Forma de trabajo: `.claude/rules/forma-de-trabajo.md`.

## Comandos (desde la raíz)
- Instalar todo: `npm run instalar` (raíz + backend + frontend; no hay workspaces).
- Dev: `npm run dev` (concurrently: API en 3001 y web en 5173, proxy `/api` → 3001).
- Build: `npm run build --prefix frontend` (el backend no compila).
- Lint: `npm run lint --prefix frontend` (oxlint, no ESLint).
- Tests: `npm test --prefix backend` (node:test, sin base) y `npm test --prefix frontend` (node:test, utils). Front: lint + build.
- Datos: `npm run datos` regenera `database/02_datos.sql` desde `database/generador/`. Imágenes: `npm run imagenes --prefix backend` (opcional).

## Stack
- Frontend: ESM, React 19, MUI 9, framer-motion, Vite 8, fuentes por `@fontsource-variable` (Figtree, Bricolage Grotesque).
- Backend: CommonJS, Node ≥ 18, Express 4 (no 5), Sequelize 6 + pg contra Supabase (PostgreSQL).
- Deploy: Vercel (front y back). No hay `vercel.json`: la config vive en el panel de Vercel.

## Trampas
- `backend/src/index.js` exporta `app` y solo hace `listen` si se corre directo: Vercel lo importa. No muevas el `listen` fuera del `if`.
- `02_datos.sql` es generado: no lo edites a mano. Conserva lo creado desde la app (Id ≥ 1000) y hace upsert por Id.
- DB: SSL con `rejectUnauthorized: false` (apagable con `DB_SSL=false`); pool de 2 en Vercel, 10 local. La contraseña de `DATABASE_URL` se codifica sola.
- SQL Server se sacó del proyecto: no volver a agregarlo.
- Windows: el `&` de `F:\Think&Eat` rompe todo `npm run` (cmd.exe). Llamá a node directo: en `frontend/` `node node_modules/vite/bin/vite.js [build]` y `node node_modules/oxlint/bin/oxlint`; en `backend/` `node src/index.js` y `node --test`; en la raíz `node database/generador/generar.js`.
- En `sx`, `borderRadius` numérico se multiplica por `shape.borderRadius` (14): `borderRadius: 2` = 28px. Usá strings (`'12px'`) o 999.

@docs/design-tokens.md
