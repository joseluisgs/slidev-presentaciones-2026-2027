// contexto-linea.mjs <fichero> <linea> [n] — n líneas alrededor
import fs from 'node:fs'
const [f, ln, n = '12'] = process.argv.slice(2)
const lines = fs.readFileSync(f, 'utf8').split('\n')
const i = parseInt(ln, 10) - 1
const m = parseInt(n, 10)
const out = []
for (let k = Math.max(0, i - m); k <= Math.min(lines.length - 1, i + m); k++) {
  out.push(`${k + 1}: ${lines[k]}`)
}
fs.writeFileSync('tools/out/contexto-linea.txt', out.join('\n'), 'utf8')
console.log('escrito tools/out/contexto-linea.txt ·', out.length)
