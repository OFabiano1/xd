export interface Project {
  name: string
  description: string
  href: string
}

// Repositórios públicos reais em github.com/OFabiano1. Sem estrela nem contador.
// O `name` também acha o ícone (src/panel/sprites.ts) e a cena do painel (src/panel/scenes.ts).
export const projects: Project[] = [
  {
    name: 'comet',
    description: 'baixa vídeo do youtube, x, tiktok, pinterest e instagram. é colar o link e apertar enter.',
    href: 'https://github.com/OFabiano1/comet',
  },
  {
    name: 'prism',
    description: 'o design system do axolotl br. este site é feito com ele.',
    href: 'https://github.com/OFabiano1/prism',
  },
  {
    name: 'alt',
    description: 'o bot que faz o discord do axolotl br funcionar.',
    href: 'https://github.com/OFabiano1/AltX',
  },
  {
    name: 'type',
    description: 'um editor de texto quieto pra windows, em kotlin e compose desktop.',
    href: 'https://github.com/OFabiano1/type',
  },
  {
    name: 'axolotl',
    description: '"axolotl" escrito em tudo que é linguagem de programação.',
    href: 'https://github.com/OFabiano1/Axolotl',
  },
  {
    name: 'f.r.i.d.a.y.',
    description: 'organiza, indexa e arquiva sozinho os arquivos do computador.',
    href: 'https://github.com/OFabiano1/F.R.I.D.A.Y.',
  },
]
