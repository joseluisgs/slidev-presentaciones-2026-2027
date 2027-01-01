// ver-lineas.mjs <md> <marcador> — imprime las líneas alrededor del marcador (UTF-8 a fichero)
import fs from 'node:fs'
const [md, marc] = process.argv.slice(2)
const lines = fs.readFileSync(md, 'utf8').split('\n')
const i = lines.findIndex(l => l.includes(marc))
if (i < 0) { console.log('marcador no encontrado'); process.exit(1) }
const ini = Math.max(0, i - 40), fin = Math.min(lines.length, i + 40)
const out = []
for (let k = ini; k < fin; k++) out.push(`${k + 1}: ${lines[k]}`)
fs.writeFileSync('tools/out/ver-lineas.txt', out.join('\n'), 'utf8')
console.log('escrito tools/out/ver-lineas.txt (líneas', ini + 1, '-', fin, ')')
