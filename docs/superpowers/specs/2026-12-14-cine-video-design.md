# cine-video — Design (v1)

Data: 2026-12-14

## Intenção e porquê

Projeto pessoal de estudo: aplicar conhecimentos construindo um app real e publicável.
O app é um **catálogo do que está disponível agora nos streamings no Brasil** (filmes e séries),
com dados da API do TMDB. Abrir o app e ver, de forma rápida e bonita, o que dá para assistir
em cada serviço.

## Objetivos (v1)

- Listar filmes **e** séries disponíveis em streaming no Brasil (`watch_region=BR`).
- Filtrar por serviço de streaming (Netflix, Prime Video, Max, Disney+, Globoplay, etc.).
- Alternar entre Filmes e Séries.
- Ver detalhes de um título: pôster, sinopse, nota, ano, gêneros, e em quais serviços está
  (assinatura / aluguel / compra / grátis).
- Filtrar por categoria (gênero).
- Buscar por nome do filme/série e por ator.
- Ser um **PWA responsivo** instalável em Android e iPhone.
- Publicação gratuita.

## Não-objetivos (v1)

- Login e conta de usuário (fica para a v2).
- Favoritos e "já assisti" (v2, com Supabase).
- Filmes em cartaz nos cinemas (possível aba futura; fora da v1).
- Outros países além do Brasil.
- Uso comercial (a licença gratuita do TMDB é só para uso não comercial).

## Anti-objetivos (seria fracasso mesmo funcionando)

- Expor a chave/token do TMDB no código do navegador.
- App pesado ou lento no celular.
- Lista infinita sem filtros que torne impossível achar algo.
- Descumprir as regras de atribuição do TMDB e do JustWatch.

## Restrições

- **Fonte de dados:** API do TMDB v3, com o API Read Access Token (Bearer).
- **Disponibilidade em streaming** vem do JustWatch via TMDB. É **obrigatório** creditar o JustWatch
  ao exibir esses dados, e creditar o TMDB (logo + aviso "This product uses the TMDB API but is not
  endorsed or certified by TMDB").
- O TMDB não fornece link direto para o título dentro de cada streaming; apenas o link da página
  do TMDB (campo `link` em `/watch/providers`).
- Idioma dos dados: `language=pt-BR`.
- Hospedagem gratuita (plano Hobby do Vercel).

## Abordagens consideradas

1. **React + Vite + TypeScript, PWA, no Vercel com função serverless** — *escolhida*.
   App de página única, leve; PWA via `vite-plugin-pwa`; uma função serverless guarda o token
   do TMDB. Mais material de estudo, mercado amplo, Supabase tem guias para React.
2. **Next.js no Vercel** — chave escondida por natureza e SEO, mas muitos conceitos ao mesmo
   tempo e PWA mais trabalhoso; mais pesado do que o pedido.
3. **HTML/CSS/JS puro** — o mais leve e bom para fundamentos, mas filtros, paginação e depois
   login/favoritos viram muito código manual.

Escolha do usuário: **1**.

## Como (decidido)

- **Stack:** React + Vite + TypeScript.
- **PWA:** `vite-plugin-pwa` (manifest, ícones, service worker, instalável em Android e iOS).
- **Hospedagem:** Vercel (gratuito).
- **Proxy do TMDB:** função serverless no Vercel (`/api/tmdb/...`) que repassa as chamadas ao TMDB
  adicionando o token, guardado em variável de ambiente. O navegador nunca vê o token.
- **Quem constrói:** o Claude escreve todo o código; o usuário acompanha e revisa para aprender.
  O plano deve ser de tarefas completas com testes, mas cada etapa deve deixar um resumo curto
  do que foi feito e por quê, para estudo.
- **v2 (não construir agora, mas não bloquear):** Supabase para autenticação e tabelas de
  favoritos e "já assisti".

## Identidade visual (aprovada pelo usuário)

Mockup aprovado: https://claude.ai/artifact/DRGgQtZ1BojvA9m6y45SHZ (telas Início desktop,
Detalhes desktop, Início celular). Estrutura de navegação inspirada na Netflix, **sem** usar a
marca dela (nada de vermelho Netflix, fonte ou logo).

- **Conceito:** luz de projetor numa sala escura.
- **Cores:** fundo `#101218`, superfície `#1B1E27`, borda `#3A3F4D`, texto `#F2F2F0`,
  texto secundário `#C4C8D2` / `#A3A8B5`, destaque único âmbar `#F2B544` (texto sobre âmbar:
  `#15161A`).
- **Tipografia:** Archivo (Google Fonts, eixo de largura). Títulos grandes em largura condensada
  (`font-stretch: 62%`, peso 900); corpo em largura normal.
- **Pôsteres:** proporção 2:3 (imagens do TMDB). No mockup aparecem como cartazes tipográficos
  coloridos; no app, esse visual serve de fallback quando um título não tem pôster.
- Foco de teclado visível em âmbar; alvos de toque ≥ 44px.

## Comportamento da v1

### Início (destaque + fileiras)

- **Destaque** no topo: um título em alta (o 1º de `/trending/all/day`, filtrado pela regra
  geral), com imagem de fundo, nome em tipografia grande, nota/ano/duração/gêneros, sinopse curta,
  botão "Ver detalhes" e "Disponível no X e no Y".
- **Seus serviços:** chips de serviço logo abaixo; tocar num chip abre o catálogo filtrado por ele.
- **Fileiras horizontais** (rolagem lateral): "Em alta nos streamings", uma por serviço principal
  ("Na Netflix", "No Prime Video", "No Max", "No Disney+", "No Globoplay") e algumas por gênero
  ("Comédias", "Séries brasileiras"…). Cada fileira tem "Ver tudo", que abre o catálogo com o
  filtro correspondente. Quais fileiras exatamente: decisão do construtor, dentro desse espírito.
- No celular: barra inferior com Início e Buscar; Filmes/Séries no topo.

### Catálogo (grade com filtros) — aberto por Filmes, Séries, chip de serviço ou "Ver tudo"

```
┌──────────────────────────────────────────┐
│ cine-video          [ buscar...       ]  │
│ (Filmes) (Séries)                         │
│ [Netflix✓] [Prime] [Max] [Disney+] [+]    │
│ Gênero: [Todos ▾]                         │
├──────────────────────────────────────────┤
│ ▢ ▢ ▢ ▢ ▢                                 │
│ ▢ ▢ ▢ ▢ ▢   ← capas, rolagem infinita     │
├──────────────────────────────────────────┤
│ Dados: TMDB · Disponibilidade: JustWatch  │
└──────────────────────────────────────────┘
```

- Fonte: `/discover/movie` ou `/discover/tv` com `watch_region=BR`,
  `with_watch_monetization_types=flatrate|free|ads`, `sort_by=popularity.desc`, `language=pt-BR`.
- Filtro de serviços: chips com os provedores de `/watch/providers/{movie|tv}?watch_region=BR`.
  Seleção múltipla = "OU" (`with_watch_providers=8|119|...`). Nenhum selecionado = todos.
- Grade de pôsteres responsiva (2 colunas no celular, mais em telas maiores); rolagem infinita
  pela paginação do TMDB.
- Cada card: pôster, título, ano, nota.

### Regra geral: só o que está disponível no Brasil

Em **todas** as telas (catálogo, busca, página do ator), só aparecem títulos com ao menos uma
oferta de **assinatura ou grátis** no Brasil (`watch_region=BR`, tipos `flatrate|free|ads`).
Onde o TMDB não filtra direto (busca e séries do ator), uma função no servidor consulta
`/watch/providers` de cada resultado em paralelo e descarta os indisponíveis antes de responder.
Consequência aceita: uma página de resultados pode vir com menos de 20 itens e um pouco mais lenta.

### Página de detalhes do filme/série

```
┌──────────────────────────────────────────┐
│ ← voltar                                  │
│ [ backdrop grande                       ] │
│ ▢pôster  Título (2024)                    │
│          ★ 7,8 · 2h10 · Drama, Suspense   │
│          (série: 3 temporadas)            │
│ Sinopse ...                               │
│ Onde assistir                             │
│  Assinatura: [Netflix] [Max]              │
│  Grátis:     [Pluto TV]                   │
│  Aluguel/Compra: [Apple TV] [Google]      │
│  Fonte: JustWatch · ver no TMDB           │
│ Trailer  [ ▶ player do YouTube ]          │
│ Elenco   (●) (●) (●) (●) →  (abre ator)  │
│ Parecidos no streaming  ▢ ▢ ▢ ▢ →         │
└──────────────────────────────────────────┘
```

- Rota própria (`/filme/:id`, `/serie/:id`) para poder compartilhar o link.
- Dados: `/movie/{id}` ou `/tv/{id}` com `append_to_response=credits,videos,recommendations,
  watch/providers` (uma chamada só), `language=pt-BR`.
- Topo: backdrop, pôster, título, ano, nota, duração (filme) ou nº de temporadas (série), gêneros.
- Sinopse (se não houver em pt-BR, usar a em inglês).
- **Onde assistir:** logos agrupados em Assinatura / Grátis / Aluguel / Compra, crédito ao
  JustWatch e link para a página do TMDB.
- **Trailer:** primeiro trailer do YouTube (preferir dublado/legendado pt-BR; senão inglês).
  Seção some se não houver.
- **Elenco principal:** até ~10 atores com foto; tocar abre a página do ator.
- **Parecidos no streaming:** recomendações do TMDB, mantendo só as disponíveis no Brasil
  (mesma regra geral).
- Acesso direto por link a um título que deixou de estar disponível: a página abre normalmente
  e mostra "Não está mais disponível em streaming no Brasil".

### Filtro por categoria (gênero)

- Seletor de gênero no catálogo, ao lado dos chips de serviço, combinável com eles
  (`with_genres`). Listas de gêneros vêm de `/genre/movie/list` e `/genre/tv/list` (pt-BR),
  trocando conforme a aba Filmes/Séries. Seleção única na v1 (decisão minha).

### Busca por nome do filme/série e por ator

- Um único campo de busca usando `/search/multi`, com resultados em dois grupos:
  **Títulos** (filmes e séries) e **Pessoas** (atores).
- Títulos são filtrados pela regra geral (só disponíveis no Brasil), feita no servidor.
- Tocar num ator abre a **página do ator** (`/ator/:id`): foto, nome e:
  - **Filmes no streaming:** `/discover/movie` com `with_cast={id}` + filtros de streaming BR —
    só o que está disponível agora.
  - **Séries no streaming:** `/person/{id}/tv_credits`, ordenadas por popularidade e filtradas
    pela regra geral no servidor (o `/discover/tv` não aceita filtro por elenco).
  - Ator sem nada disponível: mensagem "Nada com este ator nos streamings do Brasil agora".

### Rodapé / atribuição

- Logo do TMDB + aviso padrão; crédito "Disponibilidade fornecida por JustWatch".

## Decisões menores (minhas, ajustáveis)

- O proxy só aceita os endpoints que o app usa (discover, trending, search/multi, detalhes com
  append_to_response, watch/providers, lista de provedores, gêneros, person + tv_credits):
  não vira um repassador aberto do token. Busca e séries do ator têm funções próprias que já
  devolvem a lista filtrada.
- Os chips mostram só provedores com assinatura/grátis no BR, para nenhum chip dar lista vazia.
- Durante a busca, os chips de serviço ficam ocultos/desativados (a busca não filtra por serviço).
- No catálogo, exigir um mínimo de votos (ex.: `vote_count.gte=20`) para evitar títulos sem dados.

## Deixado ao construtor

- Roteamento, gerenciamento de estado e cache de dados (ex.: React Router, TanStack Query).
- Estilização (CSS Modules, Tailwind, etc.), seguindo a identidade visual acima.
- Quais provedores aparecem fixos nos chips e quais ficam em "[+]".
- Estratégia de cache do service worker (ex.: imagens com cache-first, API com
  network-first).
- Testes e estrutura de pastas.
