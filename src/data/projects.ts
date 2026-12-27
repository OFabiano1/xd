export interface Project {
  name: string
  description: string
  href: string
  /** com imagem, o projeto aparece em destaque; sem, vai pra lista */
  image?: { file: string; alt: string; width: number; height: number }
}

// Repositórios públicos reais em github.com/OFabiano1. Sem estrela nem contador.
export const projects: Project[] = [
  {
    name: 'alt',
    description: 'o bot do discord do axolotl br. tem nível, loja, aposta com diamante de mentira e dá um oi por dia pra cada pessoa.',
    href: 'https://github.com/OFabiano1/AltX',
  },
  {
    name: 'prism',
    description: 'o design system do axolotl br. tem cor, componente e até regra de como escrever. este site segue.',
    href: 'https://github.com/OFabiano1/prism',
    image: {
      file: 'prism.webp',
      alt: 'banner do prism: um losango na frente de seis faixas coloridas',
      width: 1272,
      height: 392,
    },
  },
  {
    name: 'type',
    description: 'editor de nota pra windows. abre, escreve, fecha. sem conta e sem nuvem: cada nota é um .md numa pasta sua.',
    href: 'https://github.com/OFabiano1/type',
  },
  {
    name: 'comet',
    description: 'cola o link e ele baixa o vídeo. pega do youtube, x, tiktok, pinterest e instagram, e gif do x sai .gif de verdade.',
    href: 'https://github.com/OFabiano1/comet',
    image: {
      file: 'comet.webp',
      alt: 'comet no terminal, baixando um vídeo com a barra roxa em 64%',
      width: 1356,
      height: 970,
    },
  },
  {
    name: 'axolotl',
    description: 'hello world, só que com axolote. tem em assembly, em brainfuck e em mais umas trinta linguagens.',
    href: 'https://github.com/OFabiano1/Axolotl',
  },
  {
    name: 'f.r.i.d.a.y.',
    description: 'arruma pasta bagunçada. separa por tipo e por projeto, acha duplicado e mostra tudo antes de mexer. não gostou, desfaz.',
    href: 'https://github.com/OFabiano1/F.R.I.D.A.Y.',
  },
]
