export interface Project {
  name: string
  description: string
  href: string
}

// Repositórios públicos reais em github.com/OFabiano1. Sem estrela nem contador.
export const projects: Project[] = [
  {
    name: 'alt',
    description: 'o motor por trás do discord do axolotl br.',
    href: 'https://github.com/OFabiano1/AltX',
  },
  {
    name: 'prism',
    description: 'identidade transformada em código. o design system deste site e do axolotl br.',
    href: 'https://github.com/OFabiano1/prism',
  },
  {
    name: 'type',
    description: 'um editor de texto que sai do seu caminho, feito para windows.',
    href: 'https://github.com/OFabiano1/type',
  },
  {
    name: 'comet',
    description: 'baixe mídia da internet sem sair do terminal.',
    href: 'https://github.com/OFabiano1/comet',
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
