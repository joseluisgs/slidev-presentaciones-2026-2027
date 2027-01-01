// barrido-eds.mjs — busca patrones del port en un deck EDS (args: <md> <patron1> <patron2> ...)
import fs from 'node:fs'
const [f, ...pats] = process.argv.slice(2)
const lines = fs.readFileSync(f, 'utf8').split('\n')
const out = []
for (const p of pats) {
  const re = new RegExp(p, 'gi')
  const hits = []
  lines.forEach((l, i) => { if (re.test(l)) { hits.push(`${i + 1}: ${l.trim().slice(0, 150)}`); re.lastIndex = 0 } })
  out.push(`### ${p}: ${hits.length}`)
  out.push(...hits)
}
fs.writeFileSync('tools/out/fichero-busqueda.txt', out.join('\n'), 'utf8')
console.log(out.filter(l => l.startsWith('###')).join(' · '))
