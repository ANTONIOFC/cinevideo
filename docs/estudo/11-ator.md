# 11 — Página do ator

## O que foi feito
`/ator/:id` mostra a foto (ou as iniciais), o nome e duas seções: **Filmes nos streamings** e **Séries nos streamings**. Cada seção só aparece se tiver itens; se as duas estiverem vazias, a página diz "Nada com este ator nos streamings do Brasil agora".

## Por quê
- **Reaproveitamento:** a página usa a mesma `Grid` e o mesmo `PosterCard` do catálogo, o mesmo hook de dados e o mesmo padrão de erro da página de detalhes (id inválido ou 404 = "Pessoa não encontrada"; erro de rede = "Tentar de novo"). Quase nada novo foi preciso, porque as peças já eram genéricas.
- **A lógica difícil está no servidor:** filmes vêm filtrados pelo próprio TMDB; séries são conferidas uma a uma pelo servidor (etapa 4). A tela só mostra o que recebe.
- **Estado vazio com mensagem:** uma tela em branco parece quebrada. Dizer o que aconteceu ("nada disponível agora") é parte do design.

## Para pesquisar
- "Reuso de componentes e hooks".
- "Empty states (estados vazios) em UX".
