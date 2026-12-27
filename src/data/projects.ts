export interface Project {
  name: string
  description: string
  href: string
  /** 10x10 do bloco no console da abertura */
  icon: string[]
  /** com imagem, o projeto aparece em destaque; sem, vai pra lista */
  image?: { file: string; alt: string; width: number; height: number }
}

// Repositórios públicos reais em github.com/OFabiano1. Sem estrela nem contador.
export const projects: Project[] = [
  {
    name: 'alt',
    description: 'o bot que faz o discord do axolotl br funcionar.',
    href: 'https://github.com/OFabiano1/AltX',
    icon: [
      '....##....',
      '....##....',
      '.########.',
      '.#......#.',
      '.#.#..#.#.',
      '.#......#.',
      '.#.####.#.',
      '.########.',
      '...#..#...',
      '..##..##..',
    ],
  },
  {
    name: 'prism',
    description: 'o design system do axolotl br. este site é feito com ele.',
    href: 'https://github.com/OFabiano1/prism',
    icon: [
      '....##....',
      '...#.##...',
      '...#.##...',
      '..#..###..',
      '.#...####.',
      '##########',
      '.#...####.',
      '..#..###..',
      '...#.##...',
      '....##....',
    ],
    image: {
      file: 'prism.webp',
      alt: 'banner do prism: um losango na frente de seis faixas coloridas',
      width: 1272,
      height: 392,
    },
  },
  {
    name: 'type',
    description: 'um editor de texto quieto pra windows, em kotlin e compose desktop.',
    href: 'https://github.com/OFabiano1/type',
    icon: [
      '.########.',
      '.########.',
      '.#..##..#.',
      '....##....',
      '....##....',
      '....##....',
      '....##....',
      '....##....',
      '...####...',
      '..........',
    ],
  },
  {
    name: 'comet',
    description: 'baixa vídeo do youtube, x, tiktok, pinterest e instagram. é colar o link e apertar enter.',
    href: 'https://github.com/OFabiano1/comet',
    icon: [
      '..........',
      '.....####.',
      '#...######',
      '..#.######',
      '.#..######',
      '...#.####.',
      '#.#.......',
      '.#..#.....',
      '...#......',
      '..#.......',
    ],
    image: {
      file: 'comet.webp',
      alt: 'comet no terminal, baixando um vídeo com a barra roxa em 64%',
      width: 1356,
      height: 970,
    },
  },
  {
    name: 'axolotl',
    description: '"axolotl" escrito em tudo que é linguagem de programação.',
    href: 'https://github.com/OFabiano1/Axolotl',
    icon: [
      '..##..##..',
      '.#......#.',
      '.#......#.',
      '.#......#.',
      '#........#',
      '#........#',
      '.#......#.',
      '.#......#.',
      '.#......#.',
      '..##..##..',
    ],
  },
  {
    name: 'f.r.i.d.a.y.',
    description: 'organiza, indexa e arquiva sozinho os arquivos do computador.',
    href: 'https://github.com/OFabiano1/F.R.I.D.A.Y.',
    icon: [
      '..........',
      '.####.....',
      '.#...####.',
      '.#......#.',
      '.########.',
      '.#......#.',
      '.#......#.',
      '.#......#.',
      '.########.',
      '..........',
    ],
  },
]
