# 13 — Publicação

## O que foi feito
- `vercel.json` com uma regra de **rewrite**: qualquer endereço que não comece com `/api/` devolve o `index.html`. Sem isso, abrir direto `seusite.com/filme/123` daria 404, porque no servidor não existe um arquivo com esse nome (a rota só existe dentro do React Router).
- `README.md` com como rodar, testar e publicar.

## Por quê
- **Variáveis de ambiente:** o token vive em `.env.local` no seu computador (ignorado pelo git) e, na internet, no painel do Vercel (`vercel env add`). O código é o mesmo nos dois lugares; só o valor muda.
- **Deploy:** o Vercel pega o projeto, roda `npm run build`, publica `dist/` como site e transforma `api/[route].ts` numa função serverless.
- **Conferir de verdade:** depois de publicar, vale checar três coisas: abrir um link direto de filme, ver que `/api/qualquercoisa` dá 404 e procurar o token nos arquivos publicados (não deve existir em lugar nenhum de `dist/`).

## O que vem na v2
Login e listas de favoritos / "já assisti" com **Supabase**. A estrutura atual não atrapalha: a API própria continua igual, e o Supabase entra como uma segunda fonte de dados no app.

## Para pesquisar
- "Rewrites vs redirects".
- "Supabase Auth e Row Level Security".
