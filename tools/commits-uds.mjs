// commits-uds.mjs <repoBase> — commits de hoy en cada UD del repo (cada UD es su propio repo)
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
const base = process.argv[2]
const desde = '2026-12-31 00:00'
const uds = fs.readdirSync(base, { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(`${base}/${d.name}/.git`))
  .map(d => d.name).sort()
const out = []
for (const ud of uds) {
  const repo = `${base}/${ud}`
  let r = ''
  try {
    r = execFileSync('git', ['-C', repo, 'log', `--since=${desde}`, '--format=%h|%ad|%s', '--date=format:%d/%m %H:%M'],
      { encoding: 'utf8' }).trim()
  } catch (e) { r = 'ERROR: ' + String(e.message).split('\n')[0] }
  out.push(`### ${ud} (${repo})`)
  out.push(r || '(sin commits hoy)')
}
fs.writeFileSync('tools/out/commits-recientes.txt', out.join('\n'), 'utf8')
console.log('escrito tools/out/commits-recientes.txt ·', uds.length, 'UDs')
