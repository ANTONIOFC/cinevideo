# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

cine-video: a PWA catalog of movies and series available **right now on Brazilian streaming services**, using TMDB data (availability from JustWatch via TMDB). React 19 + Vite + TypeScript front end, plus its own API that runs as a Vercel serverless function. Personal study project. UI text, code comments, test names and docs are in Brazilian Portuguese; keep new ones in pt-BR.

## Commands

- `npm run dev`: Vite dev server on http://localhost:5173. The API at `/api/*` runs inside it (no separate server). Needs `TMDB_TOKEN` in `.env.local` (copy `.env.example`; value is the TMDB "API Read Access Token").
- `npm test`: Vitest, run once (jsdom, globals enabled).
- Single file: `npx vitest run src/pages/Home.test.tsx`; single test by name: `npx vitest run -t "monta o detalhe"`.
- `npm run typecheck`: `tsc -b` across the three tsconfig projects.
- `npm run lint`: oxlint (config in `.oxlintrc.json`).
- `npm run build`: typecheck + production build into `dist/` (includes the service worker).
- `npm run icons`: regenerate PWA PNG icons from `public/icon.svg`.
- Deploy: `npx vercel --prod` (`TMDB_TOKEN` set as a Vercel env var).

## Architecture

Three code areas, each with its own tsconfig (`tsconfig.json` only references them):

- `server/` + `api/` (`tsconfig.server.json`, NodeNext): the API. **Relative imports here must use the `.js` extension** (`'./http.js'`). `tests/` also compiles under this config.
- `src/` (`tsconfig.app.json`, bundler resolution): the React app. Imports without extensions.
- `shared/types.ts`: the API's response types, imported by both sides. It's the contract between server and client.

### API

- `server/router.ts` `handleApi(route, query, env, fetchImpl)` is the single, framework-free entry point. It returns `{status, body, headers}`. Two thin adapters call it: `api/[route].ts` (Vercel function) and `server/devMiddleware.ts` (Vite plugin mounting `/api` in dev). A change to API behavior goes in `server/`, not in the adapters.
- Routes form a closed whitelist (`ROUTES` in `router.ts`) so the API never becomes an open proxy for the TMDB token. Adding a route means a handler in `server/routes/` plus an entry there, and a client function in `src/api/client.ts` and a hook in `src/api/hooks.ts`.
- A route is a `RouteHandler(query, tmdb)`. It validates input by throwing `BadRequest`/`NotFound` (from `server/http.ts`), calls TMDB through the injected `tmdb` function (`server/tmdb.ts`, which always adds `language=pt-BR`), normalizes raw TMDB JSON with `server/normalize.ts` into the `shared/types` shapes, and returns `ok(body)`. The router maps errors: BadRequest→400, NotFound or TMDB 404→404, anything else→502 with `no-store`. Successes get CDN cache headers (`s-maxage=3600`).
- **Product rule:** only titles with a subscription, free or ad-supported offer in Brazil appear (`flatrate|free|ads`, region `BR`). Discover filters this through TMDB parameters. Routes that can't (trending, search, recommendations on the title page, actor credits) use `filterAvailable` in `server/availability.ts`. It treats a TMDB 404 as "not available" but rethrows any other failure, so a partial list is never cached.
- `server/featuredProviders.ts` holds the fixed TMDB provider ids shown as filter chips.

### Front end

- Routing (`src/App.tsx`, react-router v7) uses Portuguese paths: `/filmes`, `/series`, `/filme/:id`, `/serie/:id`, `/ator/:id`, `/buscar`. Use `titlePath()` from `src/lib/paths.ts` to build title links.
- Data: `src/api/client.ts` (fetch wrappers that throw `ApiRequestError` with the status) → `src/api/hooks.ts` (TanStack Query; shared `staleTime` and a `retry` that never retries 4xx; infinite queries are capped at TMDB's page 500).
- Catalog filters live in the URL query string. See `src/lib/catalogParams.ts`.
- Styling: CSS Modules per component (`X.module.css`) plus design tokens in `src/styles/tokens.css`. No CSS framework.
- PWA: `pwa.config.ts` (vite-plugin-pwa/workbox). TMDB images use CacheFirst, `/api/` uses NetworkFirst, and `/api/` is denylisted from the navigate fallback. `vercel.json` rewrites every non-`/api/` path to `index.html` for deep links.

## Testing conventions

- Server tests (`tests/server/`) call route handlers directly with a fake `tmdb` (`vi.fn`) or call `handleApi` with a fake `fetchImpl`. No network.
- Component/page tests sit next to the source (`src/**/*.test.tsx`). They mock the whole client with `vi.mock('../api/client')` and render with `renderWithProviders(ui, { route })` from `src/test/render.tsx` (QueryClient + MemoryRouter).
- Some tests guard config files by reading them as text: `.env.example` must keep `TMDB_TOKEN=` empty, and `Header.module.css` must keep `env(safe-area-inset-top)`.

## Docs

- `docs/superpowers/specs/` and `docs/superpowers/plans/`: the v1 design and implementation plan.
- `docs/estudo/`: one study summary per build stage (pt-BR). When a new stage is finished, the pattern is to add the next numbered file.
- TMDB attribution must stay in the footer. The free TMDB key allows non-commercial use only.
