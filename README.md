<p align="center">
  <img src=".github/readme/banner-v8.png" alt="um axolote em pixel dando risada num painel de led, do lado do nome fabi.xd" width="100%">
</p>

# fabi.xd

Meu site pessoal. De um lado, texto: quem eu sou, o que ando fazendo, onde trabalho, o que eu
uso e o que tô ouvindo. Do outro, um painel de led onde mora um axolote.

Tá no ar em [fabi.is-a.dev](https://fabi.is-a.dev/).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset=".github/readme/site-claro.png">
    <img src=".github/readme/site-escuro.png" alt="a home do fabi.xd: o axolote no painel de led à esquerda e a apresentação à direita" width="72%">
  </picture>
  &nbsp;
  <img src=".github/readme/site-celular.png" alt="a mesma página no celular" width="22%">
</p>

<p align="center"><sub>o print muda junto com o tema do seu GitHub (escuro ou claro). e o axolote também.</sub></p>

## O painel

O axolote dorme. Cutuca que ele acorda, cutuca de novo e ele faz xD. Clica em qualquer outro canto
do painel que cai comida e ele vai buscar. Se ninguém mexe por uns 24 segundos, ele volta a dormir.

Passar o mouse (ou o tab) num projeto troca o axolote por uma cena daquele projeto. De 1 a 7 de
janeiro o site abre com fogos e o número do ano.

É tudo canvas 2D, sem biblioteca, em `src/panel/`:

| arquivo | o que tem |
| --- | --- |
| `engine.ts` | o loop, o bicho e como cada ponto acende e apaga |
| `scenes.ts` | as cenas; a chave é o nome do projeto em minúsculo |
| `sprites.ts` | os desenhos, em texto (`#` aceso, `+` meia luz, `-` quase apagado), e os ícones da lista |
| `font.ts` | a letra 5×7 do painel e da marca |
| `Panel.tsx` | o painel, o `DotIcon` e o `DotText` |

Ele para quando sai da tela e fica parado pra quem pede menos movimento no sistema.

## O que tem na página

| seção | o que mostra |
| --- | --- |
| apresentação | quem eu sou e o [axolotl br](https://dsc.gg/axolotlbr) |
| projetos | o que eu tenho no GitHub |
| trabalho | onde trabalho e onde já trabalhei |
| o que eu uso | linguagens e ferramentas do dia a dia |
| ouvindo | as 3 últimas músicas que tocaram no meu Spotify; só aparece quando tem dado de verdade |
| onde me achar | redes, e-mail e que horas são aqui |

No topo tem botão pra ligar o som e pra trocar o tema. O painel fica escuro nos dois.

Também escondi umas coisas: o terminal (`` ctrl + ` ``, e o `painel oi` escreve no led), o lab
(`#lab`, sai com `esc`) e mais uma que eu não vou contar.

## Stack

- React 18, TypeScript e Vite 5
- [Prism](https://github.com/OFabiano1/prism), o design system do axolotl br, empacotado em
  `vendor/`. Dele vêm os tokens, a JetBrains Mono e os dois temas
- CSS puro em `src/styles/`; a página inteira tá no `home.css`
- ícones do Lucide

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
| `projects.ts` | projetos; projeto novo também pede um ícone em `sprites.ts` e uma cena em `scenes.ts` (sem cena, o painel escreve o nome) |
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
