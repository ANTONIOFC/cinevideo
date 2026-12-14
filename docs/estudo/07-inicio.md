# 07 — Página inicial

## O que foi feito
- **Destaque (`Hero`)**: o primeiro título da lista "em alta hoje". Mostra fundo, nome grande, nota/ano/duração/gêneros, sinopse curta, o botão "Ver detalhes" e em quais serviços está ("Disponível no Max e no Globoplay"). Os dados extras (duração, serviços) vêm de uma segunda chamada, `useTitle`.
- **Seus serviços**: botões de serviço; tocar em um abre o catálogo de filmes já filtrado.
- **Fileiras**: "Em alta nos streamings" e as de `src/home/rows.ts` (por serviço e por gênero), cada uma com "Ver tudo".

## Por quê
- **Configuração como dado:** as fileiras são uma lista (`HOME_ROWS`), não código repetido. Para adicionar "Séries na Disney+" basta incluir uma linha. A tela só percorre a lista.
- **Várias consultas em paralelo:** cada fileira chama a API sozinha (`useDiscoverRow`). O TanStack Query dispara todas juntas e guarda o resultado; uma que falha mostra "Tentar de novo" sem derrubar o resto da página.
- **Texto que cabe:** a sinopse é cortada em 220 caracteres no limite de uma palavra, e dados que não existem (sem nota, sem duração) simplesmente não aparecem, nada de "null".

## Para pesquisar
- "Composição vs. repetição de código (DRY)".
- "Estados de carregando, erro e vazio em interfaces".
