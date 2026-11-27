<p align="center">
  <img src=".github/readme/banner.png" alt="fabi.xd — developer & creator" width="100%">
</p>

# hello world welcome to my site!

Site pessoal do **fabi**: quem eu sou, o que eu uso, o que tô ouvindo e o que ando
construindo. No ar em [ofabiano1.github.io/fabi.xd](https://ofabiano1.github.io/fabi.xd/).

## O que tem

Uma página só, de texto, em uma coluna:

| seção | o que mostra |
| --- | --- |
| apresentação | quem eu sou |
| 01. trabalho | onde trabalho e por onde passei |
| 02. projetos | meus repositórios no GitHub |
| 03. o que eu uso | a stack do dia a dia |
| 04. ouvindo | as últimas que eu ouvi no Spotify (só aparece com dado real) |
| onde me achar | redes e e-mail |

E uns segredos escondidos pelo caminho: terminal (ctrl + \`), lab (`#lab`) e mais um.

## Stack

- React 18 + TypeScript + Vite 5
- [Prism](https://github.com/OFabiano1/prism): tokens, componentes, Inter + JetBrains Mono, tema escuro e claro
- CSS puro em `src/styles/` (`home.css` é a página)
- Lucide Icons

## Rodando

```bash
npm install
npm run dev       # localhost:5173
npm run build     # tsc --noEmit && vite build
npm run preview
```

O Vite quebra em caminho com `#` (tipo `#Projetos`). Se acontecer, roda de uma cópia em
outro lugar.

## Editar conteúdo

Tudo que muda fica em `src/data/`:

- `experience.ts`: trabalho (`status: 'paused'` marca o que já acabou)
- `projects.ts`: projetos
- `stack.ts`: tecnologias
- `socials.ts`: redes e e-mail
- `spotify.json`: gerado no deploy, não edita na mão

## Deploy

O `.github/workflows/deploy.yml` publica o `dist/` no GitHub Pages a cada push e uma vez
por dia (12:00 UTC). Antes do build, o `scripts/fetch-spotify.mjs` atualiza o `spotify.json` com os
secrets `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` e `SPOTIFY_REFRESH_TOKEN`. Sem eles,
o JSON atual fica. O `vite.config.ts` usa `base: '/fabi.xd/'`.
