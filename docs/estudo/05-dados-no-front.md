# 05 — Dados no front-end

## O que foi feito
- `src/api/client.ts`: uma função por rota da nossa API (`getDiscover`, `getTitle`, `search`…). Se a resposta vier com erro, lança um `ApiRequestError` que carrega o código HTTP e a mensagem.
- `src/api/hooks.ts`: "hooks" do **TanStack Query** (`useTitle`, `useDiscoverInfinite`…). Cada um sabe buscar, guardar em cache e repetir a chamada se der erro.
- `src/lib/catalogParams.ts`: converte os filtros do catálogo (serviços, gênero, país) de e para o **endereço da página** (`/filmes?servicos=8,119&genero=35`).
- `src/lib/format.ts` e `images.ts`: pequenas funções puras (nota `8,1`, duração `2h17`, URL das imagens do TMDB).

## Por quê
- **TanStack Query** cuida do que dá trabalho fazer à mão: cache (voltar para uma tela não busca tudo de novo), estados de carregando/erro e paginação infinita (`useInfiniteQuery`). A `queryKey` é a "etiqueta" do cache: filtros diferentes, etiquetas diferentes.
- **Filtros na URL:** quem copia o link de "Comédias na Netflix" compartilha exatamente a mesma tela, e o botão voltar do navegador funciona.
- **Não repetir erro 4xx:** se o pedido está errado (404, 400), tentar de novo não adianta. Já falha de rede ou erro 5xx pode ser passageira, então tentamos uma vez mais.
- **Limite de 500 páginas:** o TMDB não entrega além disso, então `nextPageParam` para a rolagem infinita nesse ponto.

## Para pesquisar
- "Server state vs client state".
- "Infinite scroll com useInfiniteQuery".
