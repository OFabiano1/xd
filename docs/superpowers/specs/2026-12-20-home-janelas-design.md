# Home em janelas sobre um céu pontilhado

Design aprovado em 2026-12-20.

## Por quê

O fabi quer que a home pareça um lugar pra explorar, não um currículo. A referência de vibe é o
dezhen.lu: ilustração de 1 bit com pontilhado e conteúdo em janelas de sistema antigo por cima.
A ideia é pegar a vibe, não copiar: a arte, o roxo e o conteúdo são do fabi.

## Objetivos

- Uma cena de céu desenhada por código, pontilhada (dither ordenado), nos roxos do Prism, com
  nuvens andando devagar e o chibi pixel do fabi parado nela.
- O conteúdo da home em janelas com barra de título listrada, por cima da cena.
- Paper Mono (OFL, variável 100–800) como fonte da página.
- Tema claro (papel branco e roxo) e escuro (noite roxa), com um rosa de destaque.
- No topo, só som, tema e Ctrl+K no canto.

## Fora do escopo

- Arte desenhada à mão (pode trocar a cena depois).
- Mudar terminal, lab ou papel preto.
- Mexer no deploy ou no base path (isso vem com o fabi.is-a.dev).

## Não pode acontecer

- Cópia da arte, do texto ou do layout exato do dezhen.lu.
- Texto difícil de ler em cima da cena (as janelas têm fundo sólido).
- Animação que pesa: a cena roda em baixa resolução, pausa fora da tela e com a aba escondida,
  e fica parada com `prefers-reduced-motion`.
- Conteúdo inventado: os textos e dados continuam os de `src/data/`.

## Abordagens

1. **Partir da branch `redesign/fabi-xd-paineis` (escolhida).** A galeria de projetos, o Ctrl+K e
   as seções já estão prontos; troca a roupa e a abertura.
2. Refazer a partir da `main`: reescreveria coisa que já funciona.

Para a cena: canvas 2D em baixa resolução, ampliado com `image-rendering: pixelated`
(escolhido: sem dependência, leve). Um shader WebGL daria mais efeito, mas pesa mais e não
precisa.

## Decidido

- Fundo por código (o fabi escolheu); chibi em `extras/chibi.png` vai pra `public/assets/`.
- Paper Mono vem de github.com/paper-design/paper-mono, arquivo `PaperMono[wght].woff2`
  (57 KB) com a OFL junto, em `public/fonts/`.
- Trabalho na branch da sessão, a partir da branch de redesign.

## Fica pro builder

- O desenho exato das nuvens (ruído, velocidade, quantos tons de roxo).
- O tamanho e a ordem das janelas no desktop.
