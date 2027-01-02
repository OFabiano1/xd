#!/usr/bin/env node
/**
 * Busca o calendário de contribuições do GitHub e grava `src/data/github.json`
 * antes do build. Roda dentro do deploy.yml, com o token que o Actions já dá.
 *
 * Nunca derruba o deploy: sem token ou com erro na API, mantém o JSON atual.
 */
import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const LOGIN = 'OFabiano1'
const outFile = resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/github.json')

const query = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`

/** Resposta da API -> o formato do site. Sai com erro se vier qualquer coisa diferente do esperado. */
export function toData(body) {
  const calendar = body?.data?.user?.contributionsCollection?.contributionCalendar
  if (!calendar) throw new Error(body?.errors?.[0]?.message ?? 'resposta sem calendário')
  const days = calendar.weeks.flatMap((w) => w.contributionDays)
  if (!days.length) throw new Error('calendário vazio')
  // a primeira semana pode vir cortada; completa até o domingo pra grade não sair do lugar
  const first = new Date(`${days[0].date}T00:00:00Z`)
  const missing = first.getUTCDay()
  first.setUTCDate(first.getUTCDate() - missing)
  return {
    sample: false,
    total: calendar.totalContributions,
    from: first.toISOString().slice(0, 10),
    counts: [...Array(missing).fill(0), ...days.map((d) => d.contributionCount)],
  }
}

async function main() {
  try {
    const token = process.env.GITHUB_TOKEN
    if (!token) throw new Error('GITHUB_TOKEN ausente')
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'fabi.xd' },
      body: JSON.stringify({ query, variables: { login: LOGIN } }),
    })
    if (!res.ok) throw new Error(`api respondeu ${res.status}`)
    const data = toData(await res.json())
    writeFileSync(outFile, `${JSON.stringify(data)}\n`)
    console.log(`github.json atualizado: ${data.total} contribuições em ${data.counts.length} dias`)
  } catch (e) {
    console.log(`::warning::github: ${e.message} — mantendo github.json atual`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
