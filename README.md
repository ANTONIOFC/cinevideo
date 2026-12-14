# cine-video

Catálogo do que está disponível **agora nos streamings do Brasil** (filmes e séries), com dados do [TMDB](https://www.themoviedb.org/) e disponibilidade do JustWatch. É um PWA: dá para instalar no Android e no iPhone.

Projeto pessoal de estudo. React + Vite + TypeScript, API própria em função serverless no Vercel.

## Rodar no seu computador

1. `npm install`
2. Copie `.env.example` para `.env.local` e cole o seu **API Read Access Token** do TMDB em `TMDB_TOKEN=` (pegue em https://www.themoviedb.org/settings/api). Esse arquivo nunca vai para o git.
3. `npm run dev` e abra http://localhost:5173

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento (a API em `/api/*` roda junto) |
| `npm test` | testes (Vitest) |
| `npm run typecheck` | confere os tipos do TypeScript |
| `npm run build` | gera a versão de produção em `dist/` (inclui o service worker do PWA) |
| `npm run icons` | gera os ícones PNG a partir de `public/icon.svg` |

## Como funciona

- `server/` e `api/`: a API própria. Só o servidor conhece o token do TMDB; o navegador fala apenas com `/api/*`. Só existem as rotas `discover`, `genres`, `providers`, `trending`, `search`, `title` e `actor`.
- Regra geral: só aparece título com oferta de assinatura, grátis ou com anúncios no Brasil.
- `src/`: o app (páginas, componentes, hooks de dados).
- `docs/superpowers/`: o design e o plano da v1. `docs/estudo/`: um resumo por etapa, para estudo.

## Publicar no Vercel (grátis)

1. Crie uma conta em https://vercel.com e instale o CLI: `npx vercel login`.
2. `npx vercel link` na pasta do projeto.
3. `npx vercel env add TMDB_TOKEN production` e cole o token.
4. `npx vercel --prod`.

O arquivo `vercel.json` faz os endereços do app (como `/filme/123`) abrirem direto, sem erro 404.

## Atribuição

Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB. Disponibilidade nos serviços fornecida por JustWatch. O rodapé usa um selo de texto "TMDB": troque pelo logo oficial (https://www.themoviedb.org/about/logos-attribution).

Uso não comercial apenas (condição da chave gratuita do TMDB).
