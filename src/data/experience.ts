export interface ExperienceItem {
  company: string
  role: string
  period: string
  description: string
  tech: string[]
  href?: string
}

// Trabalhos de verdade, do jeito que eu falaria, sem cara de currículo.
export const experience: ExperienceItem[] = [
  {
    company: 'Axolotl BR',
    role: 'fundador e dev',
    period: 'desde 2020',
    description: 'cuido da comunidade e faço o que roda nela: os bots, o hub na web e o SMP, nosso servidor de minecraft.',
    tech: ['Python', 'C#', 'Kotlin'],
    href: 'https://dsc.gg/axolotlbr',
  },
  {
    company: 'FarmaScale',
    role: 'programador',
    period: '2025 a 2026',
    description: 'eu era do front-end. fazia as telas, os fluxos e as ferramentas do produto. a empresa fechou em 2026.',
    tech: ['React', 'PHP'],
  },
]
