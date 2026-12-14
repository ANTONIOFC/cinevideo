# cine-video v1 — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA responsivo que mostra filmes e séries disponíveis (assinatura ou grátis) nos streamings do Brasil, com dados do TMDB, publicado de graça no Vercel.

**Architecture:** SPA React + Vite + TypeScript. Toda chamada ao TMDB passa por **uma** função serverless do Vercel (`api/[route].ts`) que despacha para handlers puros em `server/` (rotas fixas, token só no servidor, respostas já normalizadas para os tipos de `shared/types.ts`). No desenvolvimento, um plugin do Vite monta os mesmos handlers em `/api/*`, sem precisar do Vercel CLI. O front usa React Router (rotas) e TanStack Query (cache, paginação infinita).

**Tech Stack:** React 19, Vite, TypeScript, react-router (v7, modo biblioteca), @tanstack/react-query v5, CSS Modules + variáveis CSS, @fontsource-variable/archivo, vite-plugin-pwa (Workbox), Vitest + @testing-library/react + jsdom, @vercel/node (tipos).

**Spec:** `docs/superpowers/specs/2026-12-14-cine-video-design.md` (leia junto com este plano). Mockup aprovado: https://claude.ai/artifact/DRGgQtZ1BojvA9m6y45SHZ

## Global Constraints

- O token do TMDB (`TMDB_TOKEN`, API Read Access Token, enviado como `Authorization: Bearer`) existe **só** no servidor (variável de ambiente; `.env.local` no dev, nunca commitado). Nenhum arquivo em `src/` referencia o TMDB direto, exceto imagens de `https://image.tmdb.org/t/p/`.
- Toda chamada ao TMDB usa `language=pt-BR`; disponibilidade sempre com `watch_region=BR`.
- **Regra geral de disponibilidade:** um título só aparece se, no Brasil, tiver ao menos uma oferta `flatrate`, `free` ou `ads`. Vale para catálogo, início, busca, página do ator e "Parecidos".
- Discover sempre com: `watch_region=BR`, `with_watch_monetization_types=flatrate|free|ads`, `sort_by=popularity.desc`, `language=pt-BR`, `vote_count.gte=20` (exceto na página do ator, ver Task 4).
- A API própria só tem estas rotas: `discover`, `genres`, `providers`, `trending`, `search`, `title`, `actor`. Qualquer outra → 404. Nada de repassador genérico.
- Atribuição em todas as telas (rodapé): logo do TMDB + "Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB." + "Disponibilidade nos serviços fornecida por JustWatch." A seção "Onde assistir" repete o crédito ao JustWatch e tem link "Ver no TMDB" (campo `link`).
- Identidade visual (da spec): fundo `#101218`, superfície `#1B1E27`, borda `#3A3F4D`, texto `#F2F2F0`, secundário `#C4C8D2` / `#A3A8B5`, destaque único `#F2B544` (texto sobre ele `#15161A`). Fonte Archivo; títulos grandes `font-stretch: 62%`, peso 900. Foco visível âmbar (`outline: 2px solid #F2B544; outline-offset: 3px`). Alvos de toque ≥ 44px. Pôster 2:3. Nada de vermelho/fonte/logo da Netflix.
- Textos da interface em português do Brasil, em sentença (sem CAIXA ALTA em rótulos).
- Imports em `server/`, `shared/` e `api/` usam sufixo `.js` (ex.: `import { x } from './tmdb.js'`), porque o Vercel roda esses arquivos como ESM no Node. Vite e Vitest resolvem `.js` → `.ts` sozinhos.
- Todas as respostas de sucesso da API: `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`. Erros: `Cache-Control: no-store`.
- **Estudo:** cada tarefa termina com um arquivo `docs/estudo/NN-<tema>.md` (150–300 palavras, em português, para quem está aprendendo): o que foi feito, por quê, e 1–2 conceitos para pesquisar. O usuário acompanha; não escreve código.

## Review Focus

1. **TMDB fora do ar, token ausente ou inválido:** a API responde 502 (`{ error: "Falha ao falar com o TMDB" }`) ou 500 se faltar token, e a tela mostra uma mensagem com botão "Tentar de novo" — nunca carregamento infinito ou tela em branco. Testes: Task 3 (router) e Task 6 (`ErrorState`).
2. **Dados faltando no TMDB** (sem pôster, sem fundo, sem sinopse, sem data, nota 0): nada de "null", "NaN" ou "undefined" na tela; pôster cai no cartaz tipográfico; ano/nota somem. Testes: Task 2 (normalizadores) e Task 6 (`PosterCard`).
3. **Busca com termo curto ou esquisito** (1 letra, só espaços, acentos, `&`, `#`): menos de 2 caracteres não dispara chamada; o resto vai codificado. Testes: Task 4 (`search` responde lista vazia sem chamar o TMDB) e Task 10 (página não chama a API).
4. **Endereços inválidos** (`/filme/abc`, `/ator/-3`, `/filmes?servicos=foo&genero=x`): IDs não numéricos → 400 na API e "Título não encontrado"/"Pessoa não encontrada" na tela; filtros inválidos são ignorados. Testes: Task 4, Task 5 (`parseCatalogFilters`), Task 9.
5. **Fim da lista e combinação de filtros sem resultado:** a rolagem infinita para em `min(totalPages, 500)` (limite do TMDB); zero resultados mostra "Nada encontrado com esses filtros" e botão "Limpar filtros". Testes: Task 5 (`nextPageParam`) e Task 8.

---

## Estrutura de arquivos

```
api/[route].ts                 wrapper Vercel → server/router
server/
  tmdb.ts                      cliente TMDB (fetch com token)
  normalize.ts                 TMDB cru → tipos de shared/types
  availability.ts              regra geral (BR, flatrate|free|ads)
  router.ts                    rota → handler, status, cabeçalhos
  devMiddleware.ts             plugin Vite que monta o router em /api
  routes/{discover,genres,providers,trending,search,title,actor}.ts
  featuredProviders.ts         IDs dos serviços em destaque
shared/types.ts                tipos compartilhados front/servidor
src/
  main.tsx, App.tsx            bootstrap, QueryClient, rotas
  styles/tokens.css, global.css
  api/client.ts                funções fetch para /api/*
  api/hooks.ts                 hooks TanStack Query
  lib/images.ts                URLs de imagem do TMDB
  lib/catalogParams.ts         filtros do catálogo ↔ URL
  lib/format.ts                ano, nota, duração
  components/                  Layout, Header, BottomNav, Footer, PosterCard,
                               Row, Grid, ErrorState, InfiniteSentinel, ChipBar
  pages/                       Home, Catalog, Title, Search, Actor, NotFound
  home/rows.ts                 configuração das fileiras do início
tests/server/…                 testes dos handlers
src/**/*.test.tsx              testes do front (ao lado do arquivo)
docs/estudo/NN-*.md            resumos de estudo
```

---

### Task 1: Projeto base, ferramentas e tema

**Files:**
- Create: projeto Vite (`npm create vite@latest . -- --template react-ts`), `src/styles/tokens.css`, `src/styles/global.css`, `vitest.setup.ts`, `.env.example`, `.gitignore` (inclui `.env.local`, `.vercel`), `src/App.test.tsx`, `docs/estudo/01-projeto-base.md`
- Modify: `vite.config.ts`, `package.json`, `src/main.tsx`, `src/App.tsx`, `index.html`

**Interfaces:**
- Produces: scripts `npm run dev | build | test | typecheck`; variáveis CSS `--bg --surface --border --text --text-2 --text-3 --accent --on-accent --font`; `npm test` roda Vitest com jsdom e `@testing-library/jest-dom`.

- [ ] **Step 1:** `git init`, criar o projeto Vite react-ts na pasta atual (mantendo `docs/`), `npm install`. Remover o conteúdo de exemplo do Vite (`App.css`, logos, contador).
- [ ] **Step 2:** Instalar dependências: `react-router @tanstack/react-query @fontsource-variable/archivo` e dev `vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @vercel/node vite-plugin-pwa`. Conferir que existe `node_modules/@fontsource-variable/archivo/wdth.css`; se não existir, usar o `<link>` do Google Fonts `family=Archivo:wdth,wght@62..125,100..900` no `index.html`.
- [ ] **Step 3:** Configurar Vitest em `vite.config.ts` (`test: { environment: 'jsdom', setupFiles: ['./vitest.setup.ts'], globals: true }`). `vitest.setup.ts` importa `@testing-library/jest-dom/vitest` e define um `IntersectionObserver` falso em `globalThis` (classe com `observe/unobserve/disconnect` vazios que guarda o callback em `globalThis.__lastIO` para os testes dispararem). Scripts: `"test": "vitest run"`, `"typecheck": "tsc -b --noEmit"`.
- [ ] **Step 4: teste que falha** `src/App.test.tsx`: `render(<App />)` e `expect(screen.getByRole('link', { name: 'cine-video' })).toBeInTheDocument()`.
- [ ] **Step 5:** `npm test` → FAIL (não há link).
- [ ] **Step 6:** `App.tsx` mínimo com `<a href="/">cine-video</a>`. `tokens.css` com as cores da Global Constraints e `--font: 'Archivo Variable', system-ui, sans-serif`. `global.css`: `body { margin:0; background:var(--bg); color:var(--text); font-family:var(--font) }`, foco âmbar em `a, button, input, select`, `*{box-sizing:border-box}`. `index.html`: `lang="pt-BR"`, `<title>cine-video</title>`, `meta name="theme-color" content="#101218"`, viewport com `viewport-fit=cover`.
- [ ] **Step 7:** `npm test` → PASS; `npm run build` → sem erros.
- [ ] **Step 8:** `.env.example` com `TMDB_TOKEN=` e comentário apontando para https://www.themoviedb.org/settings/api.
- [ ] **Step 9:** Escrever `docs/estudo/01-projeto-base.md` (Vite, TypeScript, por que Vitest, o que é CSS com variáveis).
- [ ] **Step 10:** Commit `chore: projeto base com Vite, React, TS e Vitest` (inclui `docs/superpowers/`).

---

### Task 2: Tipos compartilhados, cliente TMDB, normalização e regra de disponibilidade

**Files:**
- Create: `shared/types.ts`, `server/tmdb.ts`, `server/normalize.ts`, `server/availability.ts`, `tests/server/normalize.test.ts`, `tests/server/availability.test.ts`, `tests/server/tmdb.test.ts`, `docs/estudo/02-dados-do-tmdb.md`
- Modify: `tsconfig` (incluir `shared`, `server`, `api`, `tests` num `tsconfig.server.json` com `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`, referenciado pelo `tsconfig.json`)

**Interfaces:**
- Produces (`shared/types.ts`):
  ```ts
  export type MediaKind = 'movie' | 'tv';
  export interface TitleSummary { id: number; kind: MediaKind; title: string; year: string | null;
    rating: number | null; posterPath: string | null; backdropPath: string | null; overview: string; }
  export interface Page<T> { page: number; totalPages: number; results: T[] }
  export interface Genre { id: number; name: string }
  export interface Provider { id: number; name: string; logoPath: string | null }
  export interface WatchOptions { subscription: Provider[]; free: Provider[]; rent: Provider[]; buy: Provider[]; tmdbLink: string | null }
  export interface CastMember { id: number; name: string; character: string; profilePath: string | null }
  export interface TitleDetail extends TitleSummary { genres: Genre[]; runtimeMinutes: number | null;
    seasons: number | null; watch: WatchOptions; trailerKey: string | null; cast: CastMember[]; similar: TitleSummary[] }
  export interface PersonSummary { id: number; name: string; profilePath: string | null; knownFor: string[] }
  export interface SearchResult { query: string; page: number; totalPages: number; titles: TitleSummary[]; people: PersonSummary[] }
  export interface ActorPage { id: number; name: string; profilePath: string | null; movies: TitleSummary[]; series: TitleSummary[] }
  export interface ApiError { error: string }
  ```
- Produces (`server/tmdb.ts`):
  `export type TmdbFetch = (path: string, params?: Record<string, string | number | undefined>) => Promise<any>`;
  `export class TmdbError extends Error { status: number }`;
  `export function createTmdb(token: string, fetchImpl: typeof fetch = fetch): TmdbFetch` — base `https://api.themoviedb.org/3`, header `Authorization: Bearer <token>`, acrescenta `language=pt-BR` se `params.language` não vier, omite parâmetros `undefined`, lança `TmdbError(status)` se `!res.ok`.
- Produces (`server/normalize.ts`):
  `toTitleSummary(raw: any, kind?: MediaKind): TitleSummary | null` (usa `raw.media_type` quando `kind` não vem; devolve `null` para `person` ou tipo desconhecido; `title ?? name`; `year` = 4 primeiros chars de `release_date ?? first_air_date` ou `null` se vazio; `rating` = `vote_average` arredondado a 1 casa, `null` se `vote_count === 0` ou ausente);
  `toProvider(raw: any): Provider`; `toWatchOptions(raw: any /* results.BR ou undefined */): WatchOptions` (`free` junta `free` + `ads`, sem repetir id).
- Produces (`server/availability.ts`):
  `isAvailableInBR(providersResponse: any): boolean` (true se `results.BR` tem `flatrate`, `free` ou `ads` não vazio);
  `filterAvailable(items: TitleSummary[], tmdb: TmdbFetch): Promise<TitleSummary[]>` — busca `/{kind}/{id}/watch/providers` de todos em paralelo, preserva a ordem, e um item cuja chamada falhou é **descartado** (não derruba os outros).

- [ ] **Step 1: testes que falham** em `tests/server/normalize.test.ts`:
  - filme `{ id: 1, title: 'A', release_date: '2024-05-01', vote_average: 8.123, vote_count: 50, poster_path: '/p.jpg', backdrop_path: null, overview: 'x' }` com kind `'movie'` → `{ id:1, kind:'movie', title:'A', year:'2024', rating:8.1, posterPath:'/p.jpg', backdropPath:null, overview:'x' }`.
  - série via `media_type: 'tv'`, `name: 'S'`, `first_air_date: ''` → `title:'S'`, `year: null`.
  - `vote_count: 0` → `rating: null`; `overview` ausente → `''`.
  - `media_type: 'person'` → `null`.
  - `toWatchOptions({ flatrate:[{provider_id:8,provider_name:'Netflix',logo_path:'/n.png'}], free:[{provider_id:1}], ads:[{provider_id:1},{provider_id:2}], link:'https://tmdb/x' })` → `subscription` com Netflix, `free` com ids `[1,2]`, `rent: []`, `buy: []`, `tmdbLink:'https://tmdb/x'`; `toWatchOptions(undefined)` → tudo vazio e `tmdbLink: null`.
- [ ] **Step 2:** testes em `tests/server/availability.test.ts`:
  - `isAvailableInBR({ results: { BR: { rent: [{}] } } })` → `false`; com `ads: [{}]` → `true`; `{ results: { US: { flatrate: [{}] } } }` → `false`.
  - `filterAvailable` com 3 itens e um `tmdb` falso: item 1 disponível, item 2 só aluguel, item 3 lança erro → resultado `[item1]`; o `tmdb` falso recebeu `'/movie/1/watch/providers'` etc.
- [ ] **Step 3:** testes em `tests/server/tmdb.test.ts` com `fetchImpl` falso: URL contém `language=pt-BR` e não contém o parâmetro `undefined`; header `Authorization` = `Bearer tok`; resposta 401 → rejeita com `TmdbError` de `status` 401.
- [ ] **Step 4:** `npm test` → FAIL (módulos não existem).
- [ ] **Step 5:** Implementar `shared/types.ts`, `server/tmdb.ts`, `server/normalize.ts`, `server/availability.ts` com as assinaturas acima.
- [ ] **Step 6:** `npm test` → PASS; `npm run typecheck` → sem erros.
- [ ] **Step 7:** `docs/estudo/02-dados-do-tmdb.md` (por que normalizar no servidor, o que é Bearer token, `Promise.allSettled`).
- [ ] **Step 8:** Commit `feat(server): cliente TMDB, normalização e regra de disponibilidade`.

---

### Task 3: Roteador da API, função do Vercel, middleware de dev e rotas de listagem

**Files:**
- Create: `server/router.ts`, `server/devMiddleware.ts`, `server/featuredProviders.ts`, `server/routes/discover.ts`, `server/routes/genres.ts`, `server/routes/providers.ts`, `server/routes/trending.ts`, `api/[route].ts`, `tests/server/router.test.ts`, `tests/server/listRoutes.test.ts`, `docs/estudo/03-api-propria.md`
- Modify: `vite.config.ts` (registrar o plugin de dev)

**Interfaces:**
- Consumes: `TmdbFetch`, `TmdbError`, normalizadores, `filterAvailable` (Task 2).
- Produces:
  - `export type RouteHandler = (query: URLSearchParams, tmdb: TmdbFetch) => Promise<ApiResult>`; `export interface ApiResult { status: number; body: unknown }`; `export class BadRequest extends Error {}` / `export class NotFound extends Error {}` (handlers lançam; o router converte).
  - `server/router.ts`: `export async function handleApi(route: string, query: URLSearchParams, env: { TMDB_TOKEN?: string }, fetchImpl?: typeof fetch): Promise<{ status: number; body: unknown; headers: Record<string,string> }>` — rota desconhecida → 404 `{ error: 'Rota não encontrada' }`; sem token → 500 `{ error: 'TMDB_TOKEN não configurado' }`; `BadRequest` → 400; `NotFound` ou `TmdbError` 404 → 404; outro `TmdbError`/erro de rede → 502 `{ error: 'Falha ao falar com o TMDB' }`; sucesso → cabeçalho de cache da Global Constraints; erro → `no-store`. Sempre `Content-Type: application/json; charset=utf-8`.
  - `api/[route].ts`: `export default async function (req: VercelRequest, res: VercelResponse)` — tira `route` do último segmento de `req.url` (sem query), chama `handleApi(route, new URL(req.url, 'http://x').searchParams, process.env)`.
  - `server/devMiddleware.ts`: `export function apiDevPlugin(): Plugin` — no `configureServer`, monta middleware em `/api` que faz o mesmo, lendo `TMDB_TOKEN` com `loadEnv(mode, cwd, '')`.
  - Rotas (`GET /api/<rota>?…`):
    - `discover?kind=movie|tv&page=1&providers=8,119&genre=35&country=BR` → `Page<TitleSummary>`. `kind` obrigatório (senão 400); `page` 1–500 (fora → 400); `providers` vira `with_watch_providers` com `|`; `genre` → `with_genres`; `country` → `with_origin_country`. Parâmetros fixos da Global Constraints. Ids não numéricos em `providers`/`genre` são ignorados.
    - `genres?kind=movie|tv` → `Genre[]` (de `/genre/{kind}/list`).
    - `providers` → `Provider[]` só dos `FEATURED_PROVIDER_IDS`, na ordem dessa lista, com nome/logo vindos de `/watch/providers/movie?watch_region=BR` + `/watch/providers/tv?watch_region=BR` (união por id).
    - `trending` → `TitleSummary[]` de `/trending/all/day` (página 1), sem pessoas, filtrado por `filterAvailable`.
  - `server/featuredProviders.ts`: `export const FEATURED_PROVIDER_IDS = [8, 119, 1899, 337, 307, 350, 531]` (Netflix, Prime Video, Max, Disney+, Globoplay, Apple TV+, Paramount+). **Verificar ao vivo no Step 9**; ajustar ids se o TMDB usar outros.

- [ ] **Step 1: testes que falham** em `tests/server/router.test.ts` (com `fetchImpl` falso):
  - `handleApi('nada', …)` → 404.
  - sem `TMDB_TOKEN` → 500 com `error: 'TMDB_TOKEN não configurado'`.
  - TMDB respondendo 500 em `discover` → 502 `{ error: 'Falha ao falar com o TMDB' }` e `Cache-Control: no-store`.
  - `fetchImpl` que rejeita (rede) → 502.
  - sucesso → `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`.
- [ ] **Step 2:** testes em `tests/server/listRoutes.test.ts`:
  - `discover?kind=tv&page=2&providers=8,abc,119&genre=35&country=BR` chama `/discover/tv` com `with_watch_providers: '8|119'`, `with_genres: '35'`, `with_origin_country: 'BR'`, `page: 2`, `watch_region: 'BR'`, `with_watch_monetization_types: 'flatrate|free|ads'`, `sort_by: 'popularity.desc'`, `'vote_count.gte': 20`; devolve `{ page: 2, totalPages, results }` normalizado.
  - `discover` sem `kind` → 400; `page=501` → 400.
  - `providers` com lista crua contendo id 8 e 9999 → só o 8, mesmo que 9999 venha primeiro.
  - `trending` descarta `media_type: 'person'` e itens indisponíveis.
- [ ] **Step 3:** `npm test` → FAIL.
- [ ] **Step 4:** Implementar router, rotas, `featuredProviders.ts`, `api/[route].ts` e `apiDevPlugin`.
- [ ] **Step 5:** `npm test` → PASS; `npm run typecheck` → OK.
- [ ] **Step 6:** Pedir ao usuário o token do TMDB (instruções: criar conta, Configurações → API → "API Read Access Token") e salvar em `.env.local` como `TMDB_TOKEN=…`. Se ainda não houver token, pular os Steps 7–9 e registrar para a Task 13.
- [ ] **Step 7:** `npm run dev` e `curl "http://localhost:5173/api/discover?kind=movie&providers=8"` → JSON com `results` não vazio e títulos em português.
- [ ] **Step 8:** `curl http://localhost:5173/api/discover?kind=movie` (sem providers). Para os 3 primeiros ids, chamar o TMDB direto com o token (`curl -H "Authorization: Bearer $TMDB_TOKEN" "https://api.themoviedb.org/3/movie/<id>/watch/providers"`) e conferir que `results.BR` tem `flatrate`, `free` ou `ads`. Se algum não tiver (o TMDB ignorou a monetização sem `with_watch_providers`), mudar `discover` para enviar `with_watch_providers` com todos os `FEATURED_PROVIDER_IDS` quando nenhum vier, adicionar um teste para isso em `listRoutes.test.ts` e anotar no resumo de estudo.
- [ ] **Step 9:** `curl http://localhost:5173/api/providers` → os 7 serviços presentes. Se algum faltar, procurar o id certo na resposta crua de `/watch/providers/movie?watch_region=BR` e corrigir `FEATURED_PROVIDER_IDS`.
- [ ] **Step 10:** `docs/estudo/03-api-propria.md` (função serverless, por que esconder o token, códigos HTTP 400/404/502, cache na borda).
- [ ] **Step 11:** Commit `feat(api): roteador, função do Vercel e rotas de listagem`.

---

### Task 4: Rotas de busca, detalhe e ator

**Files:**
- Create: `server/routes/search.ts`, `server/routes/title.ts`, `server/routes/actor.ts`, `tests/server/search.test.ts`, `tests/server/title.test.ts`, `tests/server/actor.test.ts`, `docs/estudo/04-busca-detalhe-ator.md`
- Modify: `server/router.ts` (registrar as três)

**Interfaces:**
- Consumes: Task 2 e `RouteHandler`, `BadRequest`, `NotFound` (Task 3).
- Produces:
  - `search?q=…&page=1` → `SearchResult`. `q` com `trim().length < 2` → `{ query, page: 1, totalPages: 0, titles: [], people: [] }` **sem** chamar o TMDB. Usa `/search/multi` (`include_adult=false`). `titles` = filmes/séries filtrados por `filterAvailable`; `people` = pessoas com `known_for_department === 'Acting'`, `knownFor` = até 3 títulos de `known_for`.
  - `title?kind=movie|tv&id=123` → `TitleDetail`. `id` precisa ser inteiro positivo (senão 400). Uma chamada `/{kind}/{id}` com `append_to_response=credits,videos,recommendations,watch/providers` e `include_video_language=pt,en,null`. Se `overview` vier vazio, segunda chamada `/{kind}/{id}` com `language=en-US` só para pegar a sinopse. `runtimeMinutes` = `runtime` (filme) ou `null`; `seasons` = `number_of_seasons` (série) ou `null`. `watch` = `toWatchOptions(raw['watch/providers'].results.BR)`. `cast` = 10 primeiros de `credits.cast`. `similar` = até 12 primeiros de `recommendations.results`, normalizados com o `kind` da própria recomendação (`media_type`, senão o `kind` da página) e filtrados por `filterAvailable`.
  - `export function pickTrailer(videos: any[]): string | null` — só `site === 'YouTube'` e `type === 'Trailer'`; preferência `iso_639_1 === 'pt'`, depois `'en'`, depois qualquer; devolve `key`.
  - `actor?id=123` → `ActorPage`. `/person/{id}` (404 → `NotFound`); filmes = `/discover/movie` com `with_cast=id` + parâmetros fixos **sem** `vote_count.gte`; séries = `/person/{id}/tv_credits` → `cast` sem repetidos por id, ordenado por `popularity` desc, 20 primeiros, normalizados como `'tv'`, filtrados por `filterAvailable`.

- [ ] **Step 1: testes que falham** `tests/server/search.test.ts`:
  - `q=' a '` → `titles: []`, `people: []` e o `tmdb` falso **não** foi chamado.
  - `q='ação & aventura'` chega ao `tmdb` com `query: 'ação & aventura'` (a codificação fica a cargo do `URLSearchParams` no cliente TMDB).
  - resposta com filme disponível, série indisponível e pessoa atriz → 1 título, 1 pessoa com `knownFor` preenchido.
- [ ] **Step 2:** `tests/server/title.test.ts`:
  - `id=abc` → handler lança `BadRequest` (o router devolve 400).
  - montagem completa: `runtimeMinutes` para filme, `seasons` para série, `cast` com no máximo 10, `similar` só com os disponíveis.
  - `overview: ''` → segunda chamada com `language: 'en-US'` e `overview` em inglês no resultado.
  - `pickTrailer`: lista com `[{site:'YouTube',type:'Teaser',iso_639_1:'pt',key:'t'}, {site:'YouTube',type:'Trailer',iso_639_1:'en',key:'e'}, {site:'YouTube',type:'Trailer',iso_639_1:'pt',key:'p'}]` → `'p'`; sem trailer → `null`; só Vimeo → `null`.
  - TMDB 404 → o router devolve 404.
- [ ] **Step 3:** `tests/server/actor.test.ts`: `id=-3` → `BadRequest`; séries repetidas aparecem uma vez, em ordem de popularidade, só as disponíveis; filmes vêm do discover com `with_cast: '123'` e sem `vote_count.gte`.
- [ ] **Step 4:** `npm test` → FAIL.
- [ ] **Step 5:** Implementar as três rotas e `pickTrailer`; registrar no router.
- [ ] **Step 6:** `npm test` → PASS; `npm run typecheck` → OK.
- [ ] **Step 7 (se houver token):** `curl "http://localhost:5173/api/title?kind=movie&id=1000837"` e `curl "http://localhost:5173/api/search?q=fernanda"` → respostas coerentes (conferir `watch.subscription` e `people`).
- [ ] **Step 8:** `docs/estudo/04-busca-detalhe-ator.md` (`append_to_response`, chamadas em paralelo e o custo disso, por que filtrar no servidor).
- [ ] **Step 9:** Commit `feat(api): busca, detalhe e página do ator`.

---

### Task 5: Camada de dados do front

**Files:**
- Create: `src/api/client.ts`, `src/api/hooks.ts`, `src/lib/images.ts`, `src/lib/catalogParams.ts`, `src/lib/format.ts`, `src/lib/*.test.ts`, `src/api/client.test.ts`, `docs/estudo/05-dados-no-front.md`

**Interfaces:**
- Consumes: tipos de `shared/types.ts`; rotas das Tasks 3–4.
- Produces:
  - `src/api/client.ts`: `export class ApiRequestError extends Error { status: number }`; `getDiscover(f: CatalogFilters & { page: number }): Promise<Page<TitleSummary>>`, `getGenres(kind: MediaKind): Promise<Genre[]>`, `getProviders(): Promise<Provider[]>`, `getTrending(): Promise<TitleSummary[]>`, `search(q: string, page: number): Promise<SearchResult>`, `getTitle(kind: MediaKind, id: number): Promise<TitleDetail>`, `getActor(id: number): Promise<ActorPage>`. Todas montam a query com `URLSearchParams` e lançam `ApiRequestError` com o `status` e a mensagem `error` do corpo quando `!res.ok`.
  - `src/api/hooks.ts`: `useDiscoverInfinite(f: CatalogFilters)`, `useDiscoverRow(f: CatalogFilters)` (só página 1), `useGenres(kind)`, `useProviders()`, `useTrending()`, `useSearch(q: string)` (infinito, `enabled: q.trim().length >= 2`), `useTitle(kind, id)`, `useActor(id)`. Query keys: `['discover', f]`, `['genres', kind]`, `['providers']`, `['trending']`, `['search', q]`, `['title', kind, id]`, `['actor', id]`. `staleTime` 10 min, `retry: 1`; não repetir em erro 4xx.
  - `export function nextPageParam(last: { page: number; totalPages: number }): number | undefined` — `undefined` quando `last.page >= Math.min(last.totalPages, 500)`.
  - `src/lib/catalogParams.ts`: `export interface CatalogFilters { kind: MediaKind; providers: number[]; genre: number | null; country: string | null }`; `parseCatalogFilters(kind: MediaKind, sp: URLSearchParams): CatalogFilters` (lê `servicos=8,119`, `genero=35`, `pais=BR`; descarta ids não inteiros/negativos, `pais` só se casar `/^[A-Z]{2}$/`); `toCatalogSearch(f: CatalogFilters): string` (ordem fixa `servicos`, `genero`, `pais`; omite vazios; vírgula literal entre ids, ex.: `'?servicos=8,119&genero=35'` — montado à mão, não com `URLSearchParams`, que trocaria a vírgula por `%2C`; devolve `''` ou `'?…'`); `catalogPath(f): string` → `'/filmes' | '/series'` + search.
  - `src/lib/images.ts`: `imageUrl(path: string | null, size: 'w92'|'w185'|'w342'|'w780'|'w1280'): string | null` → `https://image.tmdb.org/t/p/${size}${path}` ou `null`.
  - `src/lib/format.ts`: `formatRating(r: number | null): string | null` (`8.1` → `'8,1'`), `formatRuntime(min: number | null): string | null` (`137` → `'2h17'`, `45` → `'45min'`), `joinProviders(names: string[]): string` (`['Max']` → `'no Max'`; `['Max','Globoplay']` → `'no Max e no Globoplay'`; `['A','B','C']` → `'no A, no B e no C'`; `[]` → `''`). Sempre "no", inclusive "no Netflix" (decisão para simplificar).

- [ ] **Step 1: testes que falham** em `src/lib/catalogParams.test.ts`: `parseCatalogFilters('movie', new URLSearchParams('servicos=8,foo,-1,119&genero=x&pais=br'))` → `{ kind:'movie', providers:[8,119], genre:null, country:null }`; `toCatalogSearch(parseCatalogFilters('movie', new URLSearchParams('genero=35&servicos=8,119')))` → `'?servicos=8,119&genero=35'`; filtros vazios → `''`; `catalogPath({kind:'tv', providers:[], genre:null, country:'BR'})` → `'/series?pais=BR'`.
- [ ] **Step 2:** `src/lib/format.test.ts` e `src/lib/images.test.ts` com os exemplos das Interfaces; `imageUrl(null, 'w342')` → `null`.
- [ ] **Step 3:** `src/api/client.test.ts` com `fetch` falso: `getDiscover({kind:'tv', providers:[8], genre:35, country:null, page:2})` chama `/api/discover?kind=tv&page=2&providers=8&genre=35`; resposta 404 `{error:'x'}` → rejeita `ApiRequestError` com `status` 404 e `message` `'x'`; `search('ação & cia', 1)` codifica o `&`. `nextPageParam({page:3,totalPages:3})` → `undefined`; `{page:500,totalPages:900}` → `undefined`; `{page:1,totalPages:3}` → `2`.
- [ ] **Step 4:** `npm test` → FAIL.
- [ ] **Step 5:** Implementar os módulos.
- [ ] **Step 6:** `npm test` → PASS.
- [ ] **Step 7:** `docs/estudo/05-dados-no-front.md` (TanStack Query: cache, chave, paginação infinita; estado na URL).
- [ ] **Step 8:** Commit `feat(front): cliente da API, hooks e utilitários`.

---

### Task 6: Casca do app e componentes base

**Files:**
- Create: `src/components/Layout.tsx`, `Header.tsx`, `BottomNav.tsx`, `Footer.tsx`, `PosterCard.tsx`, `Row.tsx`, `Grid.tsx`, `ChipBar.tsx`, `ErrorState.tsx`, `InfiniteSentinel.tsx` (cada um com `.module.css`), `src/assets/tmdb-logo.svg`, `src/pages/NotFound.tsx`, testes `src/components/*.test.tsx`, `docs/estudo/06-casca-e-componentes.md`
- Modify: `src/App.tsx`, `src/main.tsx`

**Interfaces:**
- Consumes: hooks e utilitários da Task 5.
- Produces:
  - Rotas em `App.tsx` (dentro de `<Layout>`): `/` Home, `/filmes` Catalog kind movie, `/series` Catalog kind tv, `/filme/:id` Title movie, `/serie/:id` Title tv, `/ator/:id` Actor, `/buscar` Search, `*` NotFound. Nesta tarefa as páginas que ainda não existem são componentes vazios com o `<h1>` da página. `main.tsx` cria `QueryClient` e envolve com `QueryClientProvider` e `BrowserRouter`. Exportar `export function renderWithProviders(ui, { route = '/' } = {})` em `src/test/render.tsx` (MemoryRouter + QueryClient novo com `retry: false`) para todos os testes de página.
  - `titlePath(t: Pick<TitleSummary,'kind'|'id'>): string` em `src/lib/paths.ts` → `/filme/1` ou `/serie/1`.
  - `<PosterCard title={TitleSummary} size?: 'row'|'grid'>`: `<a>` para `titlePath`, com `aria-label` = título; com pôster mostra `<img loading="lazy" alt="">` em `w342`; sem pôster mostra o cartaz tipográfico (cor de fundo escolhida de forma determinística pelo `id` numa paleta de 8 tons escuros do mockup: `#2B3A55 #5A2E33 #2E4A3F #4A3B5C #6B4E2A #1F4E5F #3F3A33 #55304A`, título em Archivo condensada 900). Ano e nota só aparecem se não forem `null`.
  - `<Row title: string; seeAllHref?: string; items: TitleSummary[]; loading: boolean; error: unknown; onRetry(): void>`: `<section>` com `<h2>`, link "Ver tudo" se houver `seeAllHref`, faixa com rolagem horizontal; carregando → 6 esqueletos; erro → `<ErrorState compact>`; vazio → a fileira não é renderizada (`null`).
  - `<Grid>`: grade responsiva de `PosterCard size="grid"` (2 colunas abaixo de 600px, `repeat(auto-fill, minmax(160px, 1fr))` acima).
  - `<ChipBar providers: Provider[]; selected: number[]; onToggle(id: number): void>`: botões com `aria-pressed`, altura ≥ 44px; selecionado com fundo âmbar.
  - `<ErrorState message?: string; onRetry(): void; compact?: boolean>`: texto padrão "Não foi possível carregar. Verifique a conexão e tente de novo." e botão "Tentar de novo".
  - `<InfiniteSentinel onVisible(): void; disabled: boolean>`: `div` observada por `IntersectionObserver` (`rootMargin: '600px'`).
  - `Header`: wordmark "cine-video" (link para `/`), links Início/Filmes/Séries (marcar o ativo com `aria-current="page"`), campo de busca (`<form role="search">`, `<label>` visualmente oculto "Buscar") que no envio navega para `/buscar?q=<termo>`. Em telas < 700px: só wordmark + Filmes/Séries, sem campo de busca.
  - `BottomNav` (só < 700px, fixa embaixo, `padding-bottom: env(safe-area-inset-bottom)`): Início e Buscar, com ícones SVG inline (`aria-hidden`) e texto.
  - `Footer`: logo do TMDB (`<img alt="TMDB">`) + os dois textos de atribuição da Global Constraints.
  - Logo do TMDB: baixar um dos logos oficiais em https://www.themoviedb.org/about/logos-attribution para `src/assets/tmdb-logo.svg`.

- [ ] **Step 1: testes que falham:**
  - `PosterCard.test.tsx`: com `posterPath:null, year:null, rating:null` → mostra o título, **não** contém o texto `null`, `NaN` nem `undefined`, e não há `<img>`; com pôster → `<img>` com `src` terminando em `/w342/p.jpg`; link aponta para `/serie/7` quando `kind:'tv', id:7`.
  - `ErrorState.test.tsx`: clicar em "Tentar de novo" chama `onRetry`.
  - `Row.test.tsx`: `items: []` sem loading/erro → nada renderizado; com erro → botão "Tentar de novo".
  - `ChipBar.test.tsx`: chip selecionado tem `aria-pressed="true"`; clicar chama `onToggle(8)`.
  - `Header.test.tsx`: digitar "duna" e enviar navega para `/buscar?q=duna` (verificar com uma rota de teste que exibe `location.search`).
  - `Footer.test.tsx`: textos de atribuição do TMDB e do JustWatch presentes.
  - `App.test.tsx` (atualizar): rota `/xyz` mostra "Página não encontrada".
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar componentes, rotas, `renderWithProviders`, `paths.ts`, baixar o logo.
- [ ] **Step 4:** `npm test` → PASS; `npm run typecheck` → OK.
- [ ] **Step 5:** `npm run dev`, abrir no navegador em largura de celular e de computador: header, barra inferior e rodapé aparecem conforme o mockup.
- [ ] **Step 6:** `docs/estudo/06-casca-e-componentes.md` (componentes, props, CSS Modules, acessibilidade: `aria-pressed`, foco, rótulos).
- [ ] **Step 7:** Commit `feat(front): casca do app e componentes base`.

---

### Task 7: Página Início (destaque, serviços e fileiras)

**Files:**
- Create: `src/pages/Home.tsx`, `Home.module.css`, `src/home/rows.ts`, `src/components/Hero.tsx`, `Hero.module.css`, `src/pages/Home.test.tsx`, `docs/estudo/07-inicio.md`

**Interfaces:**
- Consumes: `useTrending`, `useTitle`, `useProviders`, `useDiscoverRow`, `Row`, `ChipBar`, `catalogPath`, `joinProviders`, `formatRating`, `formatRuntime`, `imageUrl`.
- Produces:
  - `src/home/rows.ts`: `export interface HomeRow { key: string; title: string; filters: CatalogFilters }` e `export const HOME_ROWS: HomeRow[]` nesta ordem: "Séries na Netflix" (tv, [8]), "Filmes no Prime Video" (movie, [119]), "Filmes no Max" (movie, [1899]), "Séries no Globoplay" (tv, [307]), "Filmes no Disney+" (movie, [337]), "Comédias" (movie, genre 35), "Séries brasileiras" (tv, country 'BR'). Usar os ids finais de `FEATURED_PROVIDER_IDS` (Task 3).
  - `<Hero item: TitleSummary>`: usa `useTitle(item.kind, item.id)` para duração, gêneros e `watch.subscription` + `watch.free`; mostra "Em alta hoje no Brasil", `<h1>` com o título, nota/ano/duração/gêneros (só os que existem), sinopse (cortar em 220 caracteres no limite de palavra, com "…"), botão-link "Ver detalhes" para `titlePath`, e "Disponível " + `joinProviders(nomes)`. Fundo: `imageUrl(backdropPath,'w1280')` com degradês do mockup; sem fundo, só a cor de superfície.
- Home: `Hero` com `trending[0]`; abaixo, "Seus serviços" com `ChipBar` (tocar em um chip navega para `/filmes?servicos=<id>`); depois a fileira "Em alta nos streamings" (itens 2 em diante do trending, "Ver tudo" → `/filmes`) e as `HOME_ROWS`, cada uma com "Ver tudo" → `catalogPath(filters)`. Trending com erro → `ErrorState` no lugar do destaque; trending vazio → sem destaque, fileiras normais.

- [ ] **Step 1: testes que falham** `Home.test.tsx` (com `vi.mock('../api/client')`):
  - com trending `[A, B]` e `getTitle(A)` com `watch.subscription` Max e Globoplay → `<h1>` "A" e texto "Disponível no Max e no Globoplay"; link "Ver detalhes" para `/filme/<id de A>`.
  - "Ver tudo" de "Séries na Netflix" aponta para `/series?servicos=8`.
  - clicar no chip "Netflix" leva para `/filmes?servicos=8`.
  - trending rejeitado → "Tentar de novo" aparece; clicar chama `getTrending` de novo.
  - título sem sinopse e sem nota → nenhum "null" na tela.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `rows.ts`, `Hero`, `Home`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5 (se houver token):** `npm run dev` e comparar com o mockup (desktop e celular).
- [ ] **Step 6:** `docs/estudo/07-inicio.md` (composição de componentes, várias consultas em paralelo, configuração como dado em `rows.ts`).
- [ ] **Step 7:** Commit `feat(front): página inicial com destaque e fileiras`.

---

### Task 8: Catálogo com filtros e rolagem infinita

**Files:**
- Create: `src/pages/Catalog.tsx`, `Catalog.module.css`, `src/pages/Catalog.test.tsx`, `docs/estudo/08-catalogo.md`

**Interfaces:**
- Consumes: `parseCatalogFilters`, `toCatalogSearch`, `useDiscoverInfinite`, `useGenres`, `useProviders`, `ChipBar`, `Grid`, `InfiniteSentinel`, `ErrorState`.
- Produces: `<Catalog kind: MediaKind>`. Estado dos filtros **só na URL**: lê com `useSearchParams` + `parseCatalogFilters`, escreve com `navigate(catalogPath(novo), { replace: true })` (para manter a vírgula legível). Sem botão "[+]" de mais serviços na v1: os chips são só os de `getProviders()`. Alternar chip atualiza `servicos`; `<select>` "Gênero" (`<label>` visível, opção "Todos" = sem filtro) atualiza `genero`; `pais` é preservado se vier (fileira "Séries brasileiras") e mostrado como um chip removível "Produções brasileiras". `<h1>` "Filmes" ou "Séries". Trocar de aba Filmes/Séries (no Header) zera o gênero (gêneros diferem entre os dois). Zero resultados → "Nada encontrado com esses filtros" e botão "Limpar filtros" (vai para `/filmes` ou `/series` sem query). Erro na primeira página → `ErrorState`; erro numa página seguinte → `ErrorState compact` abaixo da grade, mantendo o que já carregou.

- [ ] **Step 1: testes que falham** `Catalog.test.tsx` (mock do client):
  - rota `/filmes?servicos=8` → `getDiscover` chamado com `{ kind:'movie', providers:[8], genre:null, country:null, page:1 }`; chip Netflix com `aria-pressed="true"`.
  - clicar no chip Prime → `location.search` vira `?servicos=8,119` e há nova chamada com `providers:[8,119]`.
  - escolher "Comédia" no select → `genre: 35` na chamada.
  - `/filmes?servicos=foo` → chamada com `providers: []` (sem quebrar).
  - resposta `{ page:1, totalPages:0, results:[] }` → "Nada encontrado com esses filtros"; clicar "Limpar filtros" leva a `/filmes`.
  - disparar o `IntersectionObserver` falso (`globalThis.__lastIO`) com `totalPages: 2` → `getDiscover` com `page: 2`; com `totalPages: 1` → nenhuma chamada extra.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `Catalog`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `docs/estudo/08-catalogo.md` (estado na URL, `useInfiniteQuery`, `IntersectionObserver`).
- [ ] **Step 6:** Commit `feat(front): catálogo com filtros e rolagem infinita`.

---

### Task 9: Página de detalhes

**Files:**
- Create: `src/pages/Title.tsx`, `Title.module.css`, `src/components/WatchOptions.tsx`, `src/components/Trailer.tsx`, `src/components/CastRow.tsx` (+ `.module.css`), `src/pages/Title.test.tsx`, `docs/estudo/09-detalhes.md`

**Interfaces:**
- Consumes: `useTitle`, `Row`, `formatRating`, `formatRuntime`, `imageUrl`, `titlePath`.
- Produces: `<Title kind: MediaKind>` lendo `:id`. `id` não inteiro positivo → "Título não encontrado" sem chamar a API; `ApiRequestError` 404 ou 400 → "Título não encontrado" com link "Voltar ao início"; outros erros → `ErrorState`. Layout conforme mockup "Detalhes": botão "Voltar" (`navigate(-1)`, ou `/` se não houver histórico), fundo, pôster (fallback tipográfico), `<h1>`, linha de dados (nota, ano, duração **ou** "N temporadas" / "1 temporada", gêneros), sinopse.
  - `<WatchOptions watch: WatchOptions>`: `<h2>` "Onde assistir no Brasil"; grupos na ordem "Na assinatura", "Grátis", "Para alugar", "Para comprar", cada um só se não vazio, com logo (`w92`, `alt` = nome) e nome; se `subscription` e `free` vazios: "Não está mais disponível em streaming no Brasil" (antes dos grupos de aluguel/compra, se houver); sempre "Disponibilidade fornecida por JustWatch." e, se `tmdbLink`, link "Ver no TMDB" (`target="_blank" rel="noopener noreferrer"`).
  - `<Trailer youtubeKey: string>`: mostra uma capa (`https://i.ytimg.com/vi/<key>/hqdefault.jpg`) com botão "Assistir trailer"; só ao clicar insere o `<iframe>` de `https://www.youtube-nocookie.com/embed/<key>?autoplay=1` (`title="Trailer"`, `allow="autoplay; encrypted-media; picture-in-picture"`, `allowFullScreen`). Seção "Trailer" some quando `trailerKey` é `null`.
  - `<CastRow cast: CastMember[]>`: `<h2>` "Elenco"; cada pessoa é link para `/ator/:id` com foto (`w185`) ou iniciais, nome e personagem. Some se vazio.
  - "Parecidos nos streamings": `Row` com `similar`; some se vazio.
  - `document.title` = `"<Título> — cine-video"`.

- [ ] **Step 1: testes que falham** `Title.test.tsx`:
  - rota `/filme/abc` → "Título não encontrado" e `getTitle` **não** chamado.
  - `getTitle` rejeitando `ApiRequestError(404)` → "Título não encontrado".
  - filme com `runtimeMinutes: 137` → "2h17"; série com `seasons: 1` → "1 temporada", `seasons: 3` → "3 temporadas".
  - `watch` só com `rent` → texto "Não está mais disponível em streaming no Brasil" e grupo "Para alugar" visível; grupo "Na assinatura" ausente; crédito ao JustWatch presente.
  - `trailerKey: null` → sem heading "Trailer"; com chave → nenhum `iframe` até clicar em "Assistir trailer", depois um `iframe` com `src` contendo `youtube-nocookie.com/embed/<key>`.
  - elenco: link "Fernanda Torres" aponta para `/ator/<id>`.
  - `similar: []` → sem heading "Parecidos nos streamings".
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `docs/estudo/09-detalhes.md` (parâmetros de rota, carregar o player do YouTube só no clique para ficar leve, estados de erro).
- [ ] **Step 6:** Commit `feat(front): página de detalhes`.

---

### Task 10: Busca

**Files:**
- Create: `src/pages/Search.tsx`, `Search.module.css`, `src/pages/Search.test.tsx`, `src/lib/useDebouncedValue.ts`, `docs/estudo/10-busca.md`

**Interfaces:**
- Consumes: `useSearch`, `Grid`, `InfiniteSentinel`, `ErrorState`, `imageUrl`.
- Produces: `/buscar?q=`. Campo de busca grande no topo (`<label>` "Buscar por título ou ator", foco automático ao abrir). Digitar atualiza `q` na URL com `replace` após 350 ms (`useDebouncedValue<T>(value: T, ms: number): T`). Menos de 2 caracteres (após `trim`): texto "Digite pelo menos 2 letras." e nenhuma chamada. Resultados em duas seções: "Pessoas" (até 8, cada uma link para `/ator/:id` com foto/iniciais, nome e `knownFor` juntado por vírgula) e "Títulos" (`Grid` com rolagem infinita). Sem nada: "Nada encontrado nos streamings do Brasil para “<q>”." Sem filtros de serviço nesta página.

- [ ] **Step 1: testes que falham** `Search.test.tsx` (timers falsos do Vitest para o debounce):
  - digitar "a" e avançar 400 ms → "Digite pelo menos 2 letras." e `search` não chamado.
  - abrir `/buscar?q=ação%20%26%20cia` → `search` chamado com `'ação & cia'`.
  - resposta com 1 pessoa e 2 títulos → seções "Pessoas" e "Títulos"; link da pessoa para `/ator/<id>`.
  - resposta vazia → mensagem "Nada encontrado nos streamings do Brasil para “xyz”."
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `docs/estudo/10-busca.md` (debounce, `replace` no histórico, codificação de URL).
- [ ] **Step 6:** Commit `feat(front): busca por título e ator`.

---

### Task 11: Página do ator

**Files:**
- Create: `src/pages/Actor.tsx`, `Actor.module.css`, `src/pages/Actor.test.tsx`, `docs/estudo/11-ator.md`

**Interfaces:**
- Consumes: `useActor`, `Row` ou `Grid`, `imageUrl`.
- Produces: `/ator/:id`. Id inválido ou 404 → "Pessoa não encontrada" (sem chamar a API no caso de id inválido). Foto (`w185`, ou iniciais), `<h1>` com o nome, seção "Filmes nos streamings" e seção "Séries nos streamings" (cada uma em `Grid`, some se vazia). As duas vazias → "Nada com este ator nos streamings do Brasil agora". `document.title` = `"<Nome> — cine-video"`.

- [ ] **Step 1: testes que falham** `Actor.test.tsx`: `/ator/-3` → "Pessoa não encontrada" sem chamada; `movies:[]` e `series:[]` → mensagem de vazio; só `series` → seção "Séries nos streamings" presente e "Filmes nos streamings" ausente.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `docs/estudo/11-ator.md`.
- [ ] **Step 6:** Commit `feat(front): página do ator`.

---

### Task 12: PWA (instalável em Android e iPhone)

**Files:**
- Create: `public/icon.svg` (marca do app: "cv" em Archivo condensada 900, âmbar `#F2B544` sobre `#101218`, convertida em contornos ou desenhada como formas, sem depender da fonte), ícones gerados em `public/` (`pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png`, `apple-touch-icon-180x180.png`, `favicon.ico`), `pwa-assets.config.ts`, `src/pwa.test.ts`, `docs/estudo/12-pwa.md`
- Modify: `vite.config.ts`, `index.html`, `src/main.tsx`

**Interfaces:**
- Produces: `VitePWA({ registerType: 'autoUpdate', manifest: { name: 'cine-video', short_name: 'cine-video', description: 'O que está nos streamings do Brasil agora', lang: 'pt-BR', start_url: '/', display: 'standalone', theme_color: '#101218', background_color: '#101218', icons: [...] }, workbox: { navigateFallback: '/index.html', navigateFallbackDenylist: [/^\/api\//], runtimeCaching: [...] } })`. Cache: `https://image.tmdb.org/` → `CacheFirst`, `cacheName: 'tmdb-images'`, `maxEntries: 300`, `maxAgeSeconds: 2592000`; `/api/` → `NetworkFirst`, `cacheName: 'api'`, `networkTimeoutSeconds: 5`, `maxAgeSeconds: 86400`. `index.html`: `<link rel="apple-touch-icon" href="/apple-touch-icon-180x180.png">`, `<meta name="apple-mobile-web-app-capable" content="yes">`, `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`, `<meta name="apple-mobile-web-app-title" content="cine-video">`.

- [ ] **Step 1:** Instalar `@vite-pwa/assets-generator` (dev), criar `public/icon.svg` e `pwa-assets.config.ts` (preset `minimal2023Preset`); script `"icons": "pwa-assets-generator"`; `npm run icons` → arquivos PNG gerados em `public/`.
- [ ] **Step 2: teste que falha** `src/pwa.test.ts`: importa a config do manifest exportada de um módulo `pwa.config.ts` (`export const pwaOptions`) e verifica `display: 'standalone'`, `theme_color: '#101218'`, ícones 192 e 512 presentes, um com `purpose: 'maskable'`, e `navigateFallbackDenylist` casando `/api/discover`.
- [ ] **Step 3:** `npm test` → FAIL.
- [ ] **Step 4:** Criar `pwa.config.ts` com `pwaOptions`, usar em `vite.config.ts`; metas do iOS no `index.html`.
- [ ] **Step 5:** `npm test` → PASS; `npm run build` → `dist/manifest.webmanifest` e `dist/sw.js` existem (`ls dist`).
- [ ] **Step 6:** `npx vite preview` e, no Chrome DevTools → Application, conferir manifest sem erros e service worker ativo; Lighthouse → categoria PWA instalável.
- [ ] **Step 7:** `docs/estudo/12-pwa.md` (manifest, service worker, estratégias de cache, diferenças do iPhone: instalar via "Compartilhar → Adicionar à Tela de Início").
- [ ] **Step 8:** Commit `feat: PWA instalável com cache de imagens e API`.

---

### Task 13: Publicação no Vercel e verificação final

**Files:**
- Create: `vercel.json`, `README.md` (como rodar, testar e publicar), `docs/estudo/13-publicacao.md`

**Interfaces:**
- Produces: `vercel.json` com `{ "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }] }` para as rotas do React Router funcionarem ao abrir um link direto.

- [ ] **Step 1:** Criar `vercel.json` e `README.md`. `npm test`, `npm run typecheck`, `npm run build` → tudo verde.
- [ ] **Step 2:** Se os passos ao vivo das Tasks 3–4 foram pulados, fazê-los agora (exige `TMDB_TOKEN` em `.env.local`).
- [ ] **Step 3:** Com o usuário: criar conta no Vercel (gratuita), rodar `npx vercel login` (o usuário confirma no navegador), `npx vercel link`, `npx vercel env add TMDB_TOKEN production` (o usuário cola o token), `npx vercel --prod`.
- [ ] **Step 4:** Na URL publicada, verificar: início carrega com destaque e fileiras; abrir direto `<url>/filme/1000837` (rewrite funciona); busca "fernanda" mostra pessoas; `curl -s <url>/api/nada` → 404; o token **não** aparece em nenhum arquivo de `dist/` (`grep -r "$TMDB_TOKEN" dist` → nada).
- [ ] **Step 5:** No celular (Android e/ou iPhone): instalar na tela inicial, abrir, navegar, conferir barra inferior acima da área segura.
- [ ] **Step 6:** `docs/estudo/13-publicacao.md` (variáveis de ambiente, deploy, rewrites, o que vem na v2 com Supabase).
- [ ] **Step 7:** Commit `chore: publicação no Vercel e README`.
