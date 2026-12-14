# 06 — Casca do app e componentes base

## O que foi feito
- **Rotas** em `App.tsx` com o React Router: `/`, `/filmes`, `/series`, `/filme/:id`, `/serie/:id`, `/ator/:id`, `/buscar` e uma página "não encontrada" para o resto. O `Layout` (topo, rodapé e barra inferior do celular) envolve todas elas; o conteúdo de cada página entra no `<Outlet />`.
- **Componentes reutilizáveis:** `PosterCard` (cartaz), `Row` (fileira que rola de lado), `Grid` (grade), `ChipBar` (botões de serviço), `ErrorState` (erro com "Tentar de novo") e `InfiniteSentinel` (avisa quando o fim da lista aparece na tela).
- **CSS Modules** (`*.module.css`): os nomes de classe ficam "trancados" em cada componente, então `.title` de um não briga com `.title` de outro.

## Por quê
- **Componentes pequenos com props** (`<Row title="…" items={…} />`) deixam as páginas curtas: elas só montam peças prontas.
- **Acessibilidade desde o início:** `aria-pressed` diz a leitores de tela se o botão está ligado; `NavLink` coloca `aria-current="page"` no link da página atual; todo campo tem `<label>`; alvos de toque têm pelo menos 44px.
- **Cartaz de reserva:** títulos sem pôster ganham um cartaz tipográfico colorido (a cor vem do `id`, então é sempre a mesma). Assim nunca aparece um buraco ou a palavra "null".
- **Teste com "providers":** `renderWithProviders` em `src/test/render.tsx` envolve o componente com o roteador e o cache de dados, como no app real.

## Para pesquisar
- "Composição de componentes em React".
- "ARIA: aria-pressed e aria-current".
