# 09 — Página de detalhes

## O que foi feito
`/filme/:id` e `/serie/:id` mostram: fundo grande, pôster, título, nota, ano, duração (filme) ou temporadas (série), gêneros, sinopse, **onde assistir** (assinatura, grátis, aluguel, compra), **trailer**, **elenco** (clicável, leva à página do ator) e **parecidos nos streamings**.

## Por quê
- **Parâmetro de rota:** `:id` na rota vira `useParams().id`. Como vem do endereço, pode ser qualquer coisa ("abc", "-3"). Validamos antes e, se for inválido, nem chamamos a API: mostramos "Título não encontrado". O hook `useTitle` ganhou `enabled: id > 0` para respeitar isso.
- **Trailer só no clique:** o player do YouTube pesa e rastreia. Mostramos a capa (uma imagem) e só criamos o `<iframe>` quando a pessoa clica. Usamos `youtube-nocookie.com`, a versão que guarda menos dados.
- **Título que saiu do streaming:** se alguém abre um link antigo, a página abre normalmente e avisa "Não está mais disponível em streaming no Brasil", em vez de dar erro.
- **Erro de verdade vs. "não existe":** 404 e 400 significam "não existe"; qualquer outro erro (rede, TMDB fora) mostra "Tentar de novo".
- **Voltar com cuidado:** o botão volta no histórico, mas se a pessoa abriu o link direto (sem histórico no app), ele leva ao início.

## Para pesquisar
- "React Router: useParams e rotas dinâmicas".
- "Carregamento sob demanda (lazy loading)".
