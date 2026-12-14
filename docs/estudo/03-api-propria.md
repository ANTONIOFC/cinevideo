# 03 — API própria (a "porta" para o TMDB)

## O que foi feito
Criamos uma API pequena que fica entre o app e o TMDB:

- `server/router.ts` recebe o nome da rota (`discover`, `genres`, `providers`, `trending`), chama a função certa e devolve o resultado com o código HTTP correto.
- `api/[route].ts` é a **função serverless** do Vercel: um arquivo que o Vercel executa sob demanda, sem servidor ligado o tempo todo.
- `server/devMiddleware.ts` monta a mesma API dentro do servidor do Vite, então `npm run dev` funciona sem o Vercel.
- As rotas ficam em `server/routes/`. A de `discover` já aplica `watch_region=BR`, os tipos de oferta (assinatura/grátis/anúncios) e a ordem por popularidade.

## Por quê
- **Esconder o token:** tudo que está no navegador pode ser lido por qualquer pessoa. O token do TMDB fica numa variável de ambiente (`.env.local` no seu computador, painel do Vercel na internet), e só o servidor a lê.
- **Lista fechada de rotas:** se a API repassasse qualquer endereço ao TMDB, alguém poderia usar a sua chave para qualquer coisa. Aqui só existem as rotas que o app usa.
- **Códigos HTTP:** 400 = pedido inválido (culpa de quem chamou), 404 = não existe, 500 = faltou configuração nossa, 502 = o TMDB (outro servidor) falhou. Isso ajuda a achar o problema.
- **Cache na borda** (`s-maxage`): o Vercel guarda a resposta por 1 hora e reaproveita, então o TMDB é chamado bem menos.

## Para pesquisar
- "Serverless functions".
- "HTTP status codes 4xx vs 5xx".
- "Variáveis de ambiente e arquivo .env".
