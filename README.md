<p align="center">
  <img src=".github/readme/banner-v6.png" alt="fabi.xd — developer & creator" width="100%">
</p>

# fabi.xd

Meu canto na internet: quem eu sou, onde trabalho, o que ando construindo, o que eu uso e
o que tô ouvindo. Uma página só, de texto, em uma coluna.

No ar em **[ofabiano1.github.io/xd](https://ofabiano1.github.io/xd/)**.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset=".github/readme/site-claro.png">
    <img src=".github/readme/site-escuro.png" alt="a home do fabi.xd: apresentação, trabalho e projetos em uma coluna de texto" width="72%">
  </picture>
  &nbsp;
  <img src=".github/readme/site-celular.png" alt="a mesma página no celular" width="22%">
</p>

<p align="center"><sub>o print segue o tema do seu GitHub: escuro ou claro.</sub></p>

## O que tem na página

| seção | o que mostra |
| --- | --- |
| apresentação | quem eu sou e o [axolotl br](https://dsc.gg/axolotlbr) |
| 01. trabalho | onde trabalho e por onde passei |
| 02. projetos | meus repositórios no GitHub |
| 03. o que eu uso | a stack do dia a dia |
| 04. ouvindo | as últimas 3 que tocaram no Spotify (só aparece com dado real) |
| 05. onde me achar | redes e e-mail (vira 04 quando o "ouvindo" não aparece) |

No topo dá pra ligar o som e trocar entre tema escuro e claro.

Tem uns segredos pelo caminho: o terminal (`` ctrl + ` ``), o lab (`#lab`, fecha no `esc`) e
mais um que fica pra você achar.

## Stack

- React 18 + TypeScript + Vite 5
- [Prism](https://github.com/OFabiano1/prism), vendorizado em `vendor/`: tokens,
  componentes, Inter + JetBrains Mono, tema escuro e claro
- CSS puro em `src/styles/` (`home.css` é a página)
- Lucide Icons

## Rodando local

```bash
npm install
npm run dev       # localhost:5173/xd/
npm run build     # tsc --noEmit && vite build
npm run preview
```

O Vite quebra em caminho com `#` (tipo `#Projetos`). Se acontecer, roda de uma cópia em
outro lugar.

## Editando o conteúdo

Tudo que muda na página fica em `src/data/`:

| arquivo | o que é |
| --- | --- |
| `experience.ts` | trabalho (`status: 'paused'` marca o que já acabou) |
| `projects.ts` | projetos |
| `stack.ts` | tecnologias, cada uma com uma nota curta |
| `socials.ts` | redes e e-mail |
| `spotify.json` | gerado no deploy, não edita na mão |

## Deploy

O `.github/workflows/deploy.yml` publica o `dist/` no GitHub Pages:

- a cada push na `main`;
- uma vez por dia, às 12:00 UTC (9h em Brasília), pra atualizar o "ouvindo" sem commit;
- na mão, pelo botão *Run workflow* no Actions.

Antes do build, o `scripts/fetch-spotify.mjs` busca as últimas faixas com os secrets
`SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` e `SPOTIFY_REFRESH_TOKEN` (scope
`user-read-recently-played`). Sem secret ou com erro na API, ele mantém o JSON atual e o
deploy segue.

O site mora em `/xd/`, então o `vite.config.ts` usa `base: '/xd/'`. Se o repositório mudar
de nome, muda ali também (e no `public/404.html`).

## Licença

[MIT](LICENSE).
