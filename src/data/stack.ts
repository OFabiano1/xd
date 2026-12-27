export interface StackItem {
  name: string
  /** nota curta: pra que eu uso, ou uma história pequena */
  note: string
}

// Lista completa, na home e no terminal (`stack`). O parágrafo da home tá no Home.tsx.
export const stack: StackItem[] = [
  { name: 'C#', note: 'a principal, pra app e ferramenta' },
  { name: 'Kotlin', note: 'app de desktop; o type é nele' },
  { name: 'Python', note: 'bot e script rápido; o alt é nele' },
  { name: 'Elixir', note: 'a curiosidade de 2026' },
  { name: 'TypeScript', note: 'este site inteiro' },
  { name: 'JavaScript', note: 'o que eu usava antes do TS' },
  { name: 'React', note: 'este site e o prism são nele' },
  { name: 'HTML', note: 'o que sobra quando o css não carrega' },
  { name: 'CSS', note: 'aqui é escrito na mão' },
  { name: 'Git', note: 'commit com o número da versão na frente' },
]
