# 10 — Busca

## O que foi feito
`/buscar?q=…` tem um campo grande, resultados em duas seções ("Pessoas" e "Títulos") e rolagem infinita nos títulos. A busca do topo da página só leva para cá com o termo no endereço.

## Por quê
- **Debounce:** se a busca disparasse a cada tecla, digitar "duna" faria 4 chamadas. O hook `useDebouncedValue` espera 350 ms sem digitar e só então atualiza o endereço. Menos chamadas, menos gasto da cota do TMDB, interface mais calma.
- **`replace` no histórico:** cada atualização do endereço troca a entrada atual em vez de criar uma nova. Senão o botão "voltar" passaria por `q=d`, `q=du`, `q=dun`…
- **A URL manda:** o campo de texto acompanha o endereço (e vice-versa). Assim a busca do topo e o campo da página nunca ficam desencontrados, e o link da busca é compartilhável.
- **Termo curto:** com menos de 2 letras mostramos uma dica e **não** chamamos a API. Acentos e símbolos como `&` são codificados (`encodeURIComponent` / `URLSearchParams`), senão `&` seria lido como separador de parâmetros.
- **Sem filtros de serviço aqui:** a busca do TMDB não aceita esse filtro; o servidor já descarta o que não está no Brasil.

## Para pesquisar
- "Debounce vs throttle".
- "URL encoding (percent-encoding)".
