import { readFileSync } from 'node:fs'
const summary = JSON.parse(readFileSync('coverage/coverage-summary.json', 'utf8'))
const files = Object.entries(summary).filter(([name]) => name !== 'total')
if (files.length < 5) throw Error('Missing core modules')
for (const [name, result] of files) {
  if (result.lines.pct < 80) throw Error('Below 80% line coverage: ' + name)
}
