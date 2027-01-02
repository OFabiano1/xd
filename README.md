<p align="center">
  <img src=".github/readme/banner-v9.png" alt="linhas roxas onduladas no preto, com a cara de um axolote em pixel e o nome fabi.xd num bloco embaixo" width="100%">
</p>

# fabi.xd

Meu site pessoal. Preto, letra mono e um fundo de linhas roxas que não para. Por cima vem o que
eu faço, onde trabalho, o que eu uso e como me achar.

Tá no ar em [fabi.is-a.dev](https://fabi.is-a.dev/).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset=".github/readme/site-claro.png">
    <img src=".github/readme/site-escuro.png" alt="a home do fabi.xd: uma coluna preta com fotos, commits e trabalhos em cima de linhas roxas onduladas" width="72%">
  </picture>
  &nbsp;
  <img src=".github/readme/site-celular.png" alt="a mesma página no celular" width="22%">
</p>

<p align="center"><sub>o print muda junto com o tema do seu GitHub (escuro ou claro).</sub></p>

## O fundo

É um vídeo de 15 segundos que fecha em loop, parado atrás da página enquanto o texto passa por cima
em blocos chapados. Ele fica em `public/assets/`, em três versões: `fundo.webm` (AV1, 1,7 MB),
`fundo.mp4` (H.264, 2,7 MB, pra quem não abre AV1) e `fundo.webp`, o quadro que aparece antes de
carregar.

Dá pra parar no menu, e o resto que se mexe para junto. Pra quem pede menos movimento no sistema, ele já começa
parado e nem baixa o vídeo. Pra trocar:

```bash
ffmpeg -i novo.mp4 -an -vf "fps=30,scale=1600:900" -c:v libsvtav1 -preset 6 -crf 42 public/assets/fundo.webm
```

```bash
ffmpeg -i novo.mp4 -an -vf "fps=30,scale=1600:900" -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart public/assets/fundo.mp4
```

```bash
ffmpeg -i public/assets/fundo.mp4 -frames:v 1 public/assets/fundo.webp
```

O resto do desenho tá em `src/pixel/`:

| arquivo | o que tem |
| --- | --- |
| `sprites.ts` | o axolote (a logo), o `[xD]` do rodapé e as peças das cenas, em texto |
| `scenes.ts` | a cena de cada projeto; a chave é o nome do projeto |
| `Pixels.tsx` | transforma esse texto em SVG, e o canvas de cada projeto |
| `barcode.ts` | o código de barras do rodapé (Code 39, diz FABI.XD) |
| `font.ts` | a letra 5×7 |

O painel fica em `src/panel/`: `engine.ts` é o bicho e o led, `sprites.ts` o corpo dele,
`scenes.ts` os fogos (1 a 7 de janeiro) e o letreiro. Pelo terminal dá pra escrever nele: `painel oi`.

O selo é o `public/assets/88x31.png`. Pra usar:

```html
<a href="https://fabi.is-a.dev"><img src="https://fabi.is-a.dev/assets/88x31.png" width="88" height="31" alt="fabi.xd"></a>
```

## O que tem na página

| seção | o que mostra |
| --- | --- |
| primeira tela | quem eu sou, as fotos, os commits do último ano, trabalho e o que eu uso |
| axolote | um painel de led com um axolote dentro: dorme, acorda, come e ri. Do lado, um texto que acende na rolagem e um crachá que dá pra puxar |
| projetos | o que eu tenho no GitHub; passa o mouse que o desenho anda |
| ouvindo | as 3 últimas músicas que tocaram no meu Spotify; só aparece quando tem dado de verdade |
| contato | e-mail, redes, que horas são aqui, as teclas e o meu selo de 88x31 |

O site abre escuro; o botão no topo troca pro claro e ele lembra. O som liga no rodapé.

Também escondi umas coisas: o terminal (`` ctrl + ` ``), o lab (`#lab`, sai com `esc`) e mais uma que eu não vou contar.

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
| `projects.ts` | projetos; projeto novo também pede uma cena em `src/pixel/scenes.ts` |
| `stack.ts` | linguagens e ferramentas que o terminal lista; o resumo da página tá no `Home.tsx` |
| `socials.ts` | redes e e-mail |
| `spotify.json` | o deploy gera sozinho, não mexe na mão |
| `github.json` | o calendário de commits; o deploy gera sozinho. A cópia do repositório (`sample: true`) só aparece no `npm run dev` |

## Deploy

O `.github/workflows/deploy.yml` builda e publica o `dist/` no GitHub Pages. Ele roda a
cada push na `main`, todo dia às 12:00 UTC (9h de Brasília) pra atualizar o "ouvindo" e os
commits, e quando alguém clica em *Run workflow* no Actions.

Antes do build, o `scripts/fetch-spotify.mjs` pega as últimas músicas usando os secrets
`SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` e `SPOTIFY_REFRESH_TOKEN` (com o scope
`user-read-recently-played`). Se faltar secret ou a API der erro, o script deixa o JSON
como tá e o deploy continua.

O `scripts/fetch-github.mjs` faz o mesmo com os commits e usa o token que o Actions já dá, sem
secret novo. Se a API falhar, o calendário some da página até o próximo deploy.

O domínio `fabi.is-a.dev` vem do [is-a.dev](https://github.com/is-a-dev/register) e fica salvo em
*Settings > Pages > Custom domain*. O site mora na raiz, por isso o `vite.config.ts` tem
`base: '/'`. Se um dia voltar pra `github.io/xd`, troca ali, no `public/404.html` e no
`index.html`.

Licença [MIT](LICENSE).
