# 04 — Busca, detalhe e ator

## O que foi feito
Mais três rotas na nossa API:

- **`search`**: busca por nome de filme, série ou pessoa (`/search/multi` do TMDB). Termos com menos de 2 letras nem chegam ao TMDB. Pessoas aparecem só se forem atores; títulos passam pela regra "disponível no Brasil".
- **`title`**: tudo da página de detalhes numa resposta só: dados, elenco, trailer, onde assistir e títulos parecidos.
- **`actor`**: foto, nome, filmes dele nos streamings e séries dele nos streamings.

## Por quê
- **`append_to_response`**: o TMDB deixa pedir dados extras (elenco, vídeos, recomendações, onde assistir) na mesma chamada. Em vez de 5 idas ao servidor, fazemos 1. A página abre mais rápido e gastamos menos da cota do TMDB.
- **Filtrar no servidor**: o TMDB não consegue filtrar "disponível no Brasil" na busca nem nas séries de um ator. Então o servidor consulta cada resultado (em paralelo) e descarta o que não está disponível. O custo é uma página um pouco mais lenta e, às vezes, com menos de 20 itens.
- **Validar entradas**: `id=abc` ou `page=501` viram erro 400 logo na entrada, em vez de virar uma chamada sem sentido ao TMDB.
- **Sinopse de reserva**: se não há sinopse em português, buscamos a versão em inglês.
- **Trailer**: `pickTrailer` escolhe o trailer do YouTube preferindo português, depois inglês, depois qualquer idioma.

## Para pesquisar
- "Evitar o problema N+1 em APIs".
- "Validação de entrada (input validation)".
