# 08 — Catálogo com filtros e rolagem infinita

## O que foi feito
A página `/filmes` (e `/series`) mostra uma grade de pôsteres com filtros de serviço (botões), gênero (menu) e, quando vem da fileira "Séries brasileiras", uma etiqueta removível de país. Ao chegar perto do fim da lista, a próxima página é carregada sozinha.

## Por quê
- **Filtros só na URL:** não existe `useState` para os filtros. A página lê o endereço (`useSearchParams`), e mudar um filtro é navegar para outro endereço (`navigate(..., { replace: true })`). Vantagens: o link é compartilhável, o botão voltar funciona e não há dois lugares guardando a mesma informação (que um dia ficariam diferentes).
- **Rolagem infinita sem biblioteca extra:** `useInfiniteQuery` guarda as páginas já carregadas e sabe pedir a próxima. O `InfiniteSentinel` é um elemento invisível no fim da lista, vigiado por um `IntersectionObserver` do navegador, que avisa quando ele entra na tela (com 600px de folga, para carregar antes de o usuário chegar).
- **Evitar repetidos:** o TMDB às vezes repete um título entre páginas (a popularidade muda enquanto você rola). Filtramos por `id` para o React não reclamar de chaves duplicadas.
- **Estados honestos:** carregando, erro na 1ª página, erro numa página seguinte (mantém o que já carregou) e "nada encontrado" com botão para limpar.

## Para pesquisar
- "IntersectionObserver API".
- "Single source of truth (única fonte da verdade) em estado de UI".
