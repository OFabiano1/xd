# Home em janelas sobre céu pontilhado: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** trocar a abertura e as seções da home por janelas de sistema antigo flutuando sobre um céu roxo pontilhado desenhado em canvas, com Paper Mono como fonte.

**Architecture:** um módulo puro (`src/lib/sky.ts`) gera o céu: ruído de nuvem + dither ordenado Bayer 4×4 num buffer RGBA de baixa resolução. Um componente (`SkyScene`) pinta esse buffer num `<canvas>` fixo atrás da página, ampliado com `image-rendering: pixelated`, e cuida de animação, pausa, tema e movimento reduzido. A home troca o `Section` por um `Window` com barra listrada; o conteúdo e os dados não mudam.

**Tech Stack:** React 18, TypeScript, Vite 5, Prism (vendor), CSS puro, `node --test` com type stripping nativo do Node 22 (sem dependência nova).

**Spec:** `docs/superpowers/specs/2026-12-20-home-janelas-design.md`

## Global Constraints

- Branch de trabalho: `claude/eloquent-brahmagupta-hpfhif`, já em cima de `redesign/fabi-xd-paineis`.
- Nenhuma dependência nova no `package.json`. Testes rodam com `node --test tests/`.
- Não redeclarar `--prism-*`, `--space-*`, `--text-*`, `--radius-*` nem `--font-*` (regra de `src/styles/variables.css`). Cores novas do app usam prefixo `--fx-`.
- Roxos vêm do Prism: purple-50 `#f5ebff`, 100 `#ebd6ff`, 200 `#d7adff`, 300 `#c085ff`, 500 `#8f00ff`, 700 `#6400b4`, 800 `#4e008c`, 900 `#380064`, 950 `#2a004f`.
- Rosa de destaque: `--fx-pink: #ff7ab8` (só em detalhe, nunca texto corrido em fundo claro).
- Fonte: `Paper Mono`, arquivo `public/fonts/PaperMono-var.woff2` (eixo `wght` 100–800), OFL em `public/fonts/OFL.txt`.
- Conteúdo só de `src/data/`. Nada de número, evento ou projeto inventado.
- Texto da interface em português, minúsculo, como já está (seguir o tom do `Home.tsx`).
- Não copiar arte, texto ou layout exato do dezhen.lu.
- `npm run build` (`tsc --noEmit && vite build`) passa no fim de cada task.

## Review Focus

1. **Movimento reduzido:** com `prefers-reduced-motion: reduce`, o céu aparece desenhado e parado; nenhum loop de `requestAnimationFrame` roda (Task 2, passo de verificação).
2. **Aba escondida:** com `document.hidden`, o loop para e volta quando a aba volta (Task 2).
3. **Troca de tema:** o céu muda de paleta na hora, sem esperar o próximo frame da animação nem recarregar (Task 2).
4. **Resize e rotação no celular:** o canvas acompanha a janela sem esticar nem ficar em branco (Task 2).
5. **Spotify sem dado:** sem `ouvindo`, as janelas fecham o buraco; o grid não deixa espaço vazio (Task 4).

---

### Task 1: motor do céu (puro, testado)

**Files:**
- Create: `src/lib/sky.ts`
- Create: `tests/sky.test.ts`
- Modify: `package.json` (script `"test": "node --test tests/"`)

**Interfaces:**
- Produces:
  - `export type RGB = readonly [number, number, number]`
  - `export const BAYER4: readonly number[]`: 16 limiares em `[0, 1)`, ordem Bayer 4×4 clássica `(v + 0.5) / 16`.
  - `export function hexToRgb(hex: string): RGB`
  - `export function cloudField(x: number, y: number, t: number, seed: number): number`: valor em `[0, 1]`, value noise suave com 4 oitavas (fbm), `t` desloca na horizontal (o vento).
  - `export function ditherLevel(v: number, x: number, y: number, levels: number): number`: inteiro `0..levels-1`, usa `BAYER4[(y & 3) * 4 + (x & 3)]` como limiar entre níveis.
  - `export function renderSky(out: Uint8ClampedArray, w: number, h: number, t: number, palette: readonly RGB[], seed: number): void`: preenche RGBA `w*h*4`, alpha 255. O valor da nuvem soma um gradiente vertical (céu mais claro embaixo no tema claro, como horizonte) antes do dither.

- [ ] **Step 1: escrever os testes que falham** em `tests/sky.test.ts` (importa `../src/lib/sky.ts`, usa `node:test` e `node:assert/strict`):
  - `BAYER4 tem 16 valores distintos em [0,1)`: `new Set(BAYER4).size === 16`, todos `>= 0 && < 1`.
  - `hexToRgb lê #8f00ff`: `deepEqual(hexToRgb('#8f00ff'), [143, 0, 255])`.
  - `cloudField é determinístico e fica em [0,1]`: 500 pontos aleatórios com seed 7 → todos em `[0,1]`; mesma entrada duas vezes → mesmo valor.
  - `cloudField é contínuo`: `|f(x,y) - f(x+0.01,y)| < 0.05` em 200 pontos.
  - `ditherLevel respeita os limites`: `v=0` → `0`, `v=1` → `levels-1` em toda posição 4×4, para `levels` 2, 3 e 4.
  - `ditherLevel mistura meio a meio`: com `v=0.5` e `levels=2`, o bloco 4×4 tem exatamente 8 pixels em 0 e 8 em 1.
  - `renderSky só usa cores da paleta`: `w=32,h=24`, paleta de 4 cores, todo pixel bate com uma cor da paleta e alpha 255.

- [ ] **Step 2: rodar e ver falhar**
  Run: `npm test`
  Expected: FAIL, módulo `../src/lib/sky.ts` não encontrado.

- [ ] **Step 3: implementar `src/lib/sky.ts`** com as assinaturas acima. Value noise: hash inteiro de `(ix, iy, seed)` para `[0,1)`, interpolação com smoothstep. Sem dependência, sem DOM.

- [ ] **Step 4: rodar e ver passar**
  Run: `npm test && npm run build`
  Expected: 7 testes passando; build ok.

- [ ] **Step 5: commit**
  ```bash
  git add src/lib/sky.ts tests/sky.test.ts package.json
  git commit -m "feat: motor do céu pontilhado com testes"
  ```

### Task 2: cena do céu na página

**Files:**
- Create: `src/components/SkyScene.tsx`
- Create: `src/styles/sky.css`
- Create: `public/assets/chibi.png` (cópia de `extras/chibi.png`, que já tem fundo transparente)
- Modify: `src/App.tsx` (renderiza `<SkyScene />` antes da `<Home />`, dentro do `ThemeProvider`)

**Interfaces:**
- Consumes: `renderSky`, `hexToRgb`, `RGB` da Task 1; `useTheme()` de `src/hooks/useTheme.tsx` (`{ theme: 'dark' | 'light' }`).
- Produces: `export default function SkyScene(): JSX.Element`, um `<div className="sky" aria-hidden="true">` com `<canvas>` e `<img className="sky-chibi" alt="">`.

Valores fixos:
- Escala: 1 pixel do buffer = 4 px CSS (`w = ceil(innerWidth / 4)`, `h = ceil(innerHeight / 4)`).
- Paletas (do mais escuro ao mais claro na ordem que `renderSky` usa):
  - claro: `#ffffff`, `#f5ebff`, `#d7adff`, `#a34aff`
  - escuro: `#2a004f`, `#380064`, `#4e008c`, `#7a00db`
- Animação: ~12 fps (pula frames do rAF até passar 83 ms); `t` anda `0.02` por frame.
- Seed fixa: `20`.
- Chibi: 128 px de largura, canto inferior direito com 24 px de margem, `image-rendering: pixelated`; some abaixo de 640 px de largura.
- CSS: `.sky { position: fixed; inset: 0; z-index: -1; }`, canvas com `width:100%; height:100%; image-rendering: pixelated`.

- [ ] **Step 1: escrever o componente.** Um `useEffect` por tema: cria `ImageData(w,h)`, chama `renderSky`, `putImageData`. Loop com `requestAnimationFrame` só quando `matchMedia('(prefers-reduced-motion: reduce)')` não bate; para em `visibilitychange` com `document.hidden` e retoma depois. `resize` recalcula `w/h` e redesenha na hora. Limpa tudo no cleanup.

- [ ] **Step 2: verificar no navegador** (script Playwright no scratchpad, não no repo, contra `npm run build && npm run preview`):
  - print 1440×900 nos dois temas: o céu aparece atrás e muda de paleta ao clicar em trocar tema;
  - com `reducedMotion: 'reduce'`: dois prints com 1 s de intervalo são idênticos;
  - sem reduced motion: dois prints com 1 s de intervalo diferem;
  - 390×844 e depois 844×390: o canvas cobre a tela nos dois.
  Expected: os quatro itens batem. Os prints vão pro fabi ver.

- [ ] **Step 3: commit**
  ```bash
  git add src/components/SkyScene.tsx src/styles/sky.css public/assets/chibi.png src/App.tsx
  git commit -m "feat: céu pontilhado animado atrás da home"
  ```

### Task 3: Paper Mono

**Files:**
- Create: `public/fonts/PaperMono-var.woff2` (de `fonts/webfonts/PaperMono[wght].woff2` em github.com/paper-design/paper-mono)
- Create: `public/fonts/OFL.txt` (o `OFL.txt` do mesmo repo)
- Create: `src/styles/fonts.css` (`@font-face` `Paper Mono`, `font-weight: 100 800`, `font-display: swap`, `url('/fonts/PaperMono-var.woff2')`; o Vite põe o `base` `/xd/` sozinho no build)
- Modify: `src/main.tsx` (importa `fonts.css`), `index.html` (`<link rel="preload" href="/fonts/PaperMono-var.woff2" as="font" type="font/woff2" crossorigin>`)

**Interfaces:**
- Produces: a família `'Paper Mono'`, que a Task 4 usa em `.page`.

- [ ] **Step 1: baixar os arquivos e escrever o `@font-face`.**
- [ ] **Step 2: verificar** com `npm run build && npm run preview` e Playwright: `document.fonts.check('16px "Paper Mono"')` é `true` depois de `document.fonts.ready`, e nenhuma requisição de fonte dá 404.
- [ ] **Step 3: commit**
  ```bash
  git add public/fonts src/styles/fonts.css src/main.tsx index.html
  git commit -m "feat: paper mono como fonte da página"
  ```

### Task 4: home em janelas

**Files:**
- Create: `src/components/Window.tsx`
- Modify: `src/pages/Home.tsx`, `src/styles/home.css`
- Delete: `public/assets/perfil.webp` (só a cena antiga usa; `perfil.jpg` fica, é o ícone e o og:image)

**Interfaces:**
- Consumes: família `'Paper Mono'` (Task 3); a cena fica atrás sozinha (Task 2).
- Produces: `export default function Window({ id, title, children, className }: { id: string; title: string; children: ReactNode; className?: string }): JSX.Element`, um `<section id className="win ..." aria-labelledby={`${id}-t`}>` com `<div className="win-bar"><h2 id={`${id}-t`}>{title}</h2></div>` e `<div className="win-body">`.

Decisões:
- Janelas, nesta ordem: `sobre` (o h1 "oi, eu sou o fabi.", o lead, o axolotl br, os botões de ver projetos e abrir terminal), `projetos` (a galeria da branch inteira dentro), `trabalho`, `o que eu uso`, `ouvindo` (só com `hasTracks`), `contato`.
- Some: a seção `.scene` com o retrato, `moveSceneLight`, `resetSceneLight` e a `top-nav`. O topo fica só com `fabi.xd` à esquerda e os três botões (Ctrl+K, som, tema) à direita, em caixas de borda, fixo no topo.
- O Ctrl+K continua listando todas as seções pelo `navigation`.
- Visual da janela: borda 2 px `var(--fx-ink)`, fundo sólido `var(--fx-paper)`, sombra dura `6px 6px 0 var(--fx-ink)`, raio 0. Barra de 28 px com listras horizontais (`repeating-linear-gradient(var(--fx-ink) 0 1px, transparent 1px 4px)`) e o título numa caixa de fundo sólido no começo da barra, peso 700.
  - claro: `--fx-ink: #2a004f`, `--fx-paper: #ffffff`
  - escuro: `--fx-ink: #d7adff`, `--fx-paper: #1a0030`
- `.page { font-family: 'Paper Mono', var(--font-mono); }` e tirar os `font: ... var(--font-mono)` e `font-family` soltos do `home.css`. h1 em 800.
- Layout ≥ 1024 px: grid de 12 colunas; janelas com larguras e deslocamentos diferentes (ex.: `sobre` col 1–7, `projetos` col 3–12, `trabalho` col 1–8, `o que eu uso` col 6–12…), com `margin-top` negativo leve pra uma sobrepor a outra e o céu aparecendo entre elas. A posição exata é do builder.
- < 1024 px: uma coluna, janelas empilhadas com 16 px entre elas, sem sobreposição.
- Destaque rosa: o `fabi.` do h1 e o marcador da opção ativa na galeria.

- [ ] **Step 1: criar `Window.tsx` e trocar `Section` por `Window` na `Home.tsx`; tirar a cena antiga e a `top-nav`.**
- [ ] **Step 2: reescrever o `home.css`** nos valores acima. Manter as regras da galeria, do palette e do contato que ainda servem; apagar `.scene*`, `.top-nav` e o que ficar sem uso.
- [ ] **Step 3: verificar** com `npm run build && npm run preview` e Playwright:
  - prints 1440×900 e 390×844, nos dois temas, topo e meio da página;
  - com `spotify.json` em `isMocked: true` (o padrão local), não existe `#ouvindo` e não sobra buraco no grid;
  - `Tab` a partir do topo: o skip link aparece primeiro e todo botão e link mostra foco visível;
  - `Ctrl+K` abre a busca e `Enter` em "projetos" leva até a janela;
  - `` Ctrl+` `` abre o terminal e `#lab` abre o lab;
  - contraste: texto do `win-body` sobre `--fx-paper` ≥ 4.5:1 nos dois temas (calcular com as cores finais).
  Expected: tudo bate; prints vão pro fabi.
- [ ] **Step 4: commit**
  ```bash
  git add -A src/components/Window.tsx src/pages/Home.tsx src/styles/home.css public/assets/perfil.webp
  git commit -m "feat: home em janelas sobre o céu"
  ```

### Task 5: README e versão

**Files:**
- Modify: `README.md` (tabela de seções vira janelas; stack cita Paper Mono com OFL e o céu em canvas; `npm test`), `package.json` (`"version": "6.2.0"`)

- [ ] **Step 1: atualizar os textos** no tom do README atual (curto, primeira pessoa, minúsculo onde já é).
- [ ] **Step 2: verificar** `npm test && npm run build`. Expected: testes passam, build ok.
- [ ] **Step 3: commit e push**
  ```bash
  git add README.md package.json
  git commit -m "6.2.0 - home em janelas sobre céu pontilhado"
  git push -u origin claude/eloquent-brahmagupta-hpfhif
  ```
