# fabi.xd — redesign 2.0 (prévia)

Proposta editorial para o site existente. Mantém React, TypeScript, Prism 1.1.0, dados de experiência, projetos, Spotify, tema, som, Lab, terminal, sala e deploy do GitHub Pages. O rótulo de redesign não rebaixa a versão do package.json.

## Antes / depois

Antes: HTML e bundles obtidos do site público em 18/12/2026 e renderizados localmente. Depois: build local da branch, com Spotify em modo mock (a coleta oficial permanece no workflow).

| Antes | Depois |
| --- | --- |
| ![Site original](before.webp) | ![Redesign desktop](1440-dark.webp) |

[Prévia mobile](390-dark.webp) · [Prévia clara](desktop-light.webp)

## Alterações

- Home editorial com retrato existente, seis projetos (incluindo Comet), navegação, experiência, agora, fabi.fm, stack e contatos.
- Artes tipográficas em CSS são representações, não screenshots de aplicativos.
- Ctrl/Cmd+K, busca navegável pelo teclado, terminal com autocomplete e comando `ir`, temas e som sincronizados.
- Modais nativos para terminal, Lab e sala, carregamento do Lab apenas quando solicitado; som continua opt-in.
- Retrato WebP: 396.606 bytes → cerca de 106 KB. Original permanece no repo. Fontes locais do Prism, sem Google Fonts externo.
- Metadados e canonical do site. Nenhuma dependência de runtime nova.

## QA local

- `npm ci` / `npm run build`: OK.
- Chromium headless: 320, 390, 768 e 1440 px, sem overflow horizontal de conteúdo.
- axe-core home: zero violações automatizadas em claro e escuro nas quatro larguras; não equivale a uma certificação WCAG completa.
- Ctrl+K, busca, abertura e fechamento do terminal, troca de tema, som sincronizado, navegação Lab, tabs Pong e objeto 3D: OK.
- Sem erros de execução no cenário testado; nenhuma requisição do Lab na carga inicial.
- Baseline da main: JS inicial 160,30 KB (52,34 KB gzip), CSS 42,30 KB (7,75 KB gzip); redesign: JS ~171,4 KB (55,4 KB gzip), CSS ~50,4 KB (9,5 KB gzip). Lab separado (~11,3 KB JS). O retrato menor e a retirada das fontes externas reduzem a carga inicial; não é uma medição de Lighthouse em produção.

Reproduzir em Linux x64 (dependências de QA temporárias, sem alterar o lockfile):

```sh
npm ci
npm install --no-save --package-lock=false playwright-core axe-core @sparticuz/chromium
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
# em outro terminal
node scripts/qa/redesign.mjs
```

## Próximas etapas

Não incluídos nesta primeira entrega: guestbook público (precisa armazenamento/moderação), arquivo navegável de versões, notas pessoais, idiomas adicionais, temas CRT e estudos de caso com screenshots reais dos apps. A área agora usa apenas contexto já conhecido, e o Spotify real será atualizado pelo workflow existente. A publicação continua restrita à main: não houve merge nem deploy da proposta.
