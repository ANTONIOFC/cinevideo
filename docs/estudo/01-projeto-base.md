# 01 — Projeto base

## O que foi feito
Criamos o esqueleto do app com **Vite** (o servidor de desenvolvimento e empacotador), **React** (as telas) e **TypeScript** (JavaScript com tipos, que acusa erros antes de rodar). Instalamos também as bibliotecas que vamos usar adiante: `react-router` (páginas e endereços), `@tanstack/react-query` (buscar e guardar dados da API) e a fonte **Archivo**.

Configuramos o **Vitest** para testes. Ele roda num navegador simulado (`jsdom`), então dá para testar componentes React sem abrir o navegador. O arquivo `vitest.setup.ts` ensina os testes a entender `toBeInTheDocument()` e cria um `IntersectionObserver` de mentira (o jsdom não tem), que usaremos na rolagem infinita.

As cores e a fonte do mockup viraram **variáveis CSS** em `src/styles/tokens.css` (`--bg`, `--accent`…). Em vez de repetir `#F2B544` por todo lado, usamos `var(--accent)`. Para mudar o visual, troca-se em um lugar só.

## Por quê
Começamos pelo teste (o link "cine-video" existe?), vimos ele **falhar**, e só então escrevemos o código mínimo. Esse hábito (TDD) prova que o teste realmente consegue detectar o problema.

O `.env.example` mostra qual variável de ambiente o servidor vai precisar (`TMDB_TOKEN`); o arquivo real, `.env.local`, fica fora do git.

## Para pesquisar
- "O que o Vite faz que o webpack não fazia" (módulos ES nativos no desenvolvimento).
- "CSS custom properties (variáveis CSS)".
