<p align="center">
  <img src=".github/readme/banner-v9.png" alt="axolotes em pixel nadando no preto, com a estrela e o nome fabi.xd embaixo" width="100%">
</p>

# fabi.xd

Meu site pessoal. Preto, letra mono e um lago cheio de axolote. Embaixo dele vem o que eu faço,
onde trabalho, o que eu uso e como me achar.

Tá no ar em [fabi.is-a.dev](https://fabi.is-a.dev/).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset=".github/readme/site-claro.png">
    <img src=".github/readme/site-escuro.png" alt="a home do fabi.xd: axolotes em pixel nadando atrás do texto de apresentação" width="72%">
  </picture>
  &nbsp;
  <img src=".github/readme/site-celular.png" alt="a mesma página no celular" width="22%">
</p>

<p align="center"><sub>o print muda junto com o tema do seu GitHub (escuro ou claro).</sub></p>

## O lago

Clica na água que cai comida e quem tiver perto vai buscar. Clica num axolote e ele faz xD e sai
correndo. De 1 a 7 de janeiro o número do ano aparece no fundo.

Os axolotes não são sprite: cada um é uma espinha de 15 pontos desenhada num canvas minúsculo, onde
1 pixel vale 1 célula, e depois ampliada. Por isso o corpo curva de verdade. É tudo canvas 2D, sem
biblioteca, em `src/pixel/`:

| arquivo | o que tem |
| --- | --- |
| `pond.ts` | o lago: nado, comida, cutucada e o desenho do axolote |
| `sprites.ts` | a estrela (a logo), o `[xD]` do rodapé e as peças das cenas, em texto |
| `scenes.ts` | a cena de cada projeto; a chave é o nome do projeto |
| `Pixels.tsx` | sprite vira SVG, e o canvas de cada item do catálogo |
| `Dither.tsx` | a faixa roxa antes do rodapé e a foto do olho, as duas em pontos |
| `barcode.ts` | o código de barras do rodapé (Code 39, diz FABI.XD) |
| `font.ts` | a letra 5×7 |

Tudo para quando sai da tela e fica parado pra quem pede menos movimento no sistema.

## O que tem na página

| seção | o que mostra |
| --- | --- |
| lago | quem eu sou e o [axolotl br](https://dsc.gg/axolotlbr) |
| projetos | o que eu tenho no GitHub |
| trabalho | onde trabalho e onde já trabalhei |
| o que eu uso | linguagens do dia a dia |
| ouvindo | as 3 últimas músicas que tocaram no meu Spotify; só aparece quando tem dado de verdade |
| contato | e-mail, redes e que horas são aqui |

O site abre escuro; o botão no topo troca pro claro e ele lembra. O som liga no rodapé.

Também escondi umas coisas: o terminal (`` ctrl + ` ``, e o `escreve oi` escreve no fundo do lago), o
lab (`#lab`, sai com `esc`) e mais uma que eu não vou contar.

## Stack

- React 18, TypeScript e Vite 5
- [Prism](https://github.com/OFabiano1/prism), o design system do axolotl br, empacotado em
  `vendor/`. Dele vêm os roxos, os tokens e os dois temas
- [Commit Mono](https://commitmono.com/), a letra (licença OFL)
- CSS puro em `src/styles/`; a página inteira tá no `home.css`
- ícones do Lucide no lab e na sala

## Rodando local

```bash
npm install
npm run dev       # localhost:5173
npm run build     # tsc --noEmit && vite build
npm run preview
```

Se o caminho da pasta tiver `#` (tipo `#Projetos`), o Vite quebra. Aí é só copiar o projeto
pra outra pasta e rodar de lá.

## Editando o conteúdo

O texto da página sai dos arquivos em `src/data/`:

| arquivo | o que tem |
| --- | --- |
| `experience.ts` | trabalhos; `status: 'paused'` marca os que já acabaram |
| `projects.ts` | projetos; projeto novo também pede uma cena em `src/pixel/scenes.ts` (sem ela, o espaço do desenho fica vazio) |
| `stack.ts` | linguagens e ferramentas que o terminal lista; o resumo da página tá no `Home.tsx` |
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

O domínio `fabi.is-a.dev` vem do [is-a.dev](https://github.com/is-a-dev/register) e fica salvo em
*Settings > Pages > Custom domain*. O site mora na raiz, por isso o `vite.config.ts` tem
`base: '/'`. Se um dia voltar pra `github.io/xd`, troca ali, no `public/404.html` e no
`index.html`.

Licença [MIT](LICENSE).
