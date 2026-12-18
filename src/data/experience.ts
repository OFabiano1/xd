export interface ExperienceItem {
  company: string
  role: string
  status: 'active' | 'paused'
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
    status: 'active',
    period: 'desde 2020',
    description: 'a comunidade e o que roda nela: o discord, os bots, o hub na web e o SMP.',
    tech: ['Python', 'C#', 'Kotlin'],
    href: 'https://dsc.gg/axolotlbr',
  },
  {
    company: 'FarmaScale',
    role: 'programador',
    status: 'paused',
    period: '2025 a 2026',
    description: 'front-end: as telas, os fluxos e as ferramentas do produto. a empresa fechou em 2026.',
    tech: ['React', 'PHP'],
  },
]
