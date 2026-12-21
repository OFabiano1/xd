<p align="center">
  <img src=".github/readme/banner-v6.png" alt="banner do fabi.xd: developer & creator" width="100%">
</p>

# fabi.xd

Meu site pessoal. É uma página só, feita de janelas retrô sobre um céu pontilhado: quem eu sou,
onde trabalho, o que ando fazendo, o que eu uso e o que tô ouvindo.

Tá no ar em [ofabiano1.github.io/xd](https://ofabiano1.github.io/xd/).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset=".github/readme/site-claro.png">
    <img src=".github/readme/site-escuro.png" alt="a home do fabi.xd: janelas retrô com barra listrada sobre um céu roxo pontilhado" width="72%">
  </picture>
  &nbsp;
  <img src=".github/readme/site-celular.png" alt="a home no celular: as janelas uma embaixo da outra, no tema escuro" width="22%">
</p>

<p align="center"><sub>o print muda junto com o tema do seu GitHub (escuro ou claro).</sub></p>

## O que tem na página

| janela | o que mostra |
| --- | --- |
| sobre | quem eu sou e o [axolotl br](https://dsc.gg/axolotlbr) |
| projetos | o que eu tenho no GitHub |
| trabalho | onde trabalho e onde já trabalhei |
| o que eu uso | linguagens e ferramentas do dia a dia |
| ouvindo | as 3 últimas músicas que tocaram no meu Spotify; só aparece quando tem dado de verdade |
| onde me achar | redes e e-mail |

No topo tem a busca (`ctrl + K`) e os botões pra ligar o som e trocar o tema.

Também escondi umas coisas: o terminal (`` ctrl + ` ``), o lab (`#lab`, sai com `esc`) e
mais uma que eu não vou contar.

## Stack

- React 18, TypeScript e Vite 5
- [Prism](https://github.com/OFabiano1/prism), o design system do axolotl br, empacotado em
  `vendor/`. Dele vêm os tokens, os componentes e os dois temas
- fonte: [Paper Mono](https://github.com/paper-design/paper-mono) (licença SIL OFL, em
  `public/fonts/OFL.txt`), no lugar de Inter e JetBrains Mono na página
- o céu é um canvas com dithering ordenado (`src/components/SkyScene.tsx`, `src/lib/sky.ts`);
  fica parado quando o sistema pede menos movimento
- CSS puro em `src/styles/`; a página inteira tá no `home.css`
- ícones do Lucide

## Rodando local

```bash
npm install
npm run dev       # localhost:5173/xd/
npm run build     # tsc --noEmit && vite build
npm run preview
npm test          # testes do céu (node --test)
```

Se o caminho da pasta tiver `#` (tipo `#Projetos`), o Vite quebra. Aí é só copiar o projeto
pra outra pasta e rodar de lá.

## Editando o conteúdo

O texto da página sai dos arquivos em `src/data/`:

| arquivo | o que tem |
| --- | --- |
| `experience.ts` | trabalhos; `status: 'paused'` marca os que já acabaram |
| `projects.ts` | projetos |
| `stack.ts` | linguagens e ferramentas, cada uma com uma nota curta |
| `socials.ts` | redes e e-mail |
| `spotify.json` | o deploy gera sozinho, não mexe na mão |

## Deploy

O `.github/workflows/deploy.yml` builda e publica o `dist/` no GitHub Pages. Ele roda a
cada push na `main`, todo dia às 12:00 UTC (9h de Brasília) pra atualizar o "ouvindo" sem
commit, e quando alguém clica em *Run workflow* no Actions.

Antes do build, o `scripts/fetch-spotify.mjs` pega as últimas músicas usando os secrets
`SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` e `SPOTIFY_REFRESH_TOKEN` (com o scope
`user-read-recently-played`). Se faltar secret ou a API der erro, o script deixa o JSON
como tá e o deploy continua.

O site fica em `/xd/`, por isso o `vite.config.ts` tem `base: '/xd/'`. Se o repositório
mudar de nome, troca ali e no `public/404.html`.

Licença [MIT](LICENSE).
