# 02 — Dados do TMDB

## O que foi feito
Criamos a "primeira camada" do servidor, que fala com o TMDB:

- `server/tmdb.ts`: uma função `createTmdb(token)` que monta a chamada HTTP, coloca o token no cabeçalho `Authorization: Bearer …` e já pede `language=pt-BR`. Se o TMDB responder com erro, lança um `TmdbError` com o código (401, 404…).
- `server/normalize.ts`: o TMDB devolve campos com nomes diferentes para filmes (`title`, `release_date`) e séries (`name`, `first_air_date`). Convertemos tudo para um formato único (`TitleSummary`) definido em `shared/types.ts`.
- `server/availability.ts`: a **regra geral** do app. Um título só passa se, no Brasil, tiver oferta por assinatura, grátis ou com anúncios. A função consulta vários títulos de uma vez com `Promise.allSettled`.

## Por quê
- **Normalizar no servidor** deixa o app (front-end) simples: ele só conhece um formato, e se o TMDB mudar, só mexemos num lugar.
- **Bearer token** é uma "senha" enviada em cada requisição. Por isso ela fica só no servidor, nunca no navegador.
- **`Promise.allSettled`** espera todas as consultas terminarem, mesmo que algumas falhem. Com `Promise.all`, um único erro derrubaria a lista inteira; aqui o título que falhou é só descartado.
- Os tipos em `shared/` são usados tanto pelo servidor quanto pelo app, então os dois nunca discordam sobre o formato dos dados.

## Para pesquisar
- "Promise.all vs Promise.allSettled".
- "Bearer token authentication".
