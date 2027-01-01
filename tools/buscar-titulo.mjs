// buscar-titulo.mjs <md> <titulo> [n=40] — líneas desde el título hasta n después
import fs from 'node:fs'
const [f, tit, n = '40'] = process.argv.slice(2)
const lines = fs.readFileSync(f, 'utf8').split('\n')
const i = lines.findIndex(l => l.includes(tit))
if (i < 0) { console.log('no encontrado'); process.exit(1) }
const m = parseInt(n, 10)
const out = []
for (let k = i; k < Math.min(lines.length, i + m); k++) out.push(`${k + 1}: ${lines[k]}`)
fs.writeFileSync('tools/out/contexto-linea.txt', out.join('\n'), 'utf8')
console.log('escrito desde linea', i + 1)
