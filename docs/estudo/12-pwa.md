# 12 — PWA (app instalável)

## O que foi feito
O site agora pode ser **instalado** no celular, com ícone na tela inicial e abertura em tela cheia, como um app.

- `pwa.config.ts` descreve o **manifest** (nome, cores, ícones, `display: standalone`) e o cache do **service worker** (gerado pelo `vite-plugin-pwa`).
- Os ícones PNG (64, 192, 512 e a versão "maskable") foram gerados a partir de um único desenho, `public/icon.svg`, com o comando `npm run icons`.
- No `index.html` entraram as tags para o iPhone (ícone de toque, modo tela cheia e título).

## Por quê
- **Manifest:** um JSON que diz ao navegador "este site é um app": nome, ícone, cor da barra, página inicial.
- **Service worker:** um script que fica entre o app e a internet. Aqui ele guarda os arquivos do app (abrem mesmo sem rede) e define duas estratégias de cache:
  - **Imagens do TMDB → `CacheFirst`:** se já baixou, usa a cópia local. Pôsteres quase nunca mudam, então isso poupa dados e deixa tudo rápido.
  - **Nossa API → `NetworkFirst`:** tenta a internet (espera até 5 s); se falhar, usa a última resposta guardada. Os dados ficam atuais quando há rede e ainda funcionam sem ela.
- **A API fora do fallback:** o service worker normalmente responde qualquer endereço com o `index.html` (para o roteador funcionar). Excluímos `/api/*`, senão o app receberia HTML onde esperava JSON.
- **Ícone maskable:** o Android recorta o ícone em formas diferentes (círculo, quadrado arredondado). A versão maskable tem margem de segurança para o desenho não ser cortado.
- **iPhone:** o Safari não mostra um botão de instalar. Instala-se por **Compartilhar → Adicionar à Tela de Início**.

## Para pesquisar
- "Service Worker lifecycle".
- "Cache strategies: cache-first, network-first, stale-while-revalidate".
