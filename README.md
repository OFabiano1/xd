<p align="center">
  <img src=".github/readme/banner-v6.png" alt="banner do fabi.xd: developer & creator" width="100%">
</p>

# fabi.xd

Meu site pessoal. É uma página só: quem eu sou, onde trabalho, o que ando fazendo, o que eu uso
e o que tô ouvindo.

Tá no ar em [fabi.is-a.dev](https://fabi.is-a.dev/).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset=".github/readme/site-claro.png">
    <img src=".github/readme/site-escuro.png" alt="a home do fabi.xd: a apresentação com o campo de recado, e do lado meu rosto granulado em tinta roxa" width="72%">
  </picture>
  &nbsp;
  <img src=".github/readme/site-celular.png" alt="a mesma página no celular" width="22%">
</p>

<p align="center"><sub>o print muda junto com o tema do seu GitHub (escuro ou claro).</sub></p>

## O que tem na página

| seção | o que mostra |
| --- | --- |
| apresentação | minha foto, quem eu sou, um campo pra me mandar recado e o [axolotl br](https://dsc.gg/axolotlbr) |
| 01. trabalho | onde trabalho e onde já trabalhei, o que fiz e com o quê |
| 02. projetos | o que eu tenho no GitHub; comet e prism em destaque |
| 03. o que eu uso | linguagens e ferramentas do dia a dia; clica em uma pra ver pra que serve |
| 04. ouvindo | as 3 últimas músicas que tocaram no meu Spotify; só aparece quando tem dado de verdade |
| 05. onde me achar | redes e e-mail; vira 04 quando o "ouvindo" some |

O recado abre no email de quem escreveu, com o texto pronto. Se a pessoa mandar só "oi", o site
pede a pergunta junto (`src/components/Recado.tsx`).

O boneco em cima do campo acompanha o que a pessoa digita: olha pro cursor, balança a cada letra,
pisca quando ela para e pula quando aparece um "?" (`src/components/Boneco.tsx`).

No topo tem botão pra ligar o som e pra trocar o tema. A faixa numerada de cada seção gruda no
topo enquanto você lê e leva pra próxima.

Também tem o terminal (botão na abertura ou `` ctrl + ` ``), o lab (`#lab`, sai com `esc`) e
mais uma que eu não vou contar.

## Stack

- React 18, TypeScript e Vite 5
- [Prism](https://github.com/OFabiano1/prism), o design system do axolotl br, empacotado em
  `vendor/`. Dele vêm os tokens, os componentes, as fontes (Inter e JetBrains Mono) e os
  dois temas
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
| `experience.ts` | trabalhos, com período, descrição e tecnologias |
| `projects.ts` | projetos; com `image` (arquivo em `public/assets/`) vai pro destaque |
| `stack.ts` | linguagens e ferramentas com a nota de cada uma, na página e no terminal; o parágrafo tá no `Home.tsx` |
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
