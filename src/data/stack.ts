export interface StackItem {
  name: string
  /** nota curta: pra que eu uso, ou uma história pequena */
  note: string
}

// Lista completa, mostrada no terminal (`stack`). O resumo da home é um parágrafo no Home.tsx.
export const stack: StackItem[] = [
  { name: 'C#', note: 'a principal, pra app e ferramenta' },
  { name: 'Kotlin', note: 'app de desktop e ferramenta pequena; o type é nele' },
  { name: 'Python', note: 'bot, automação e script rápido' },
  { name: 'Elixir', note: 'curiosidade séria de 2026' },
  { name: 'TypeScript', note: 'este site inteiro' },
  { name: 'JavaScript', note: 'o dia a dia antes do TS' },
  { name: 'React', note: 'o prism é feito nele' },
  { name: 'HTML', note: 'o que sobra quando o css não carrega' },
  { name: 'CSS', note: 'escrito na mão nesta página' },
  { name: 'Git', note: 'commit com o número da versão na frente' },
]
