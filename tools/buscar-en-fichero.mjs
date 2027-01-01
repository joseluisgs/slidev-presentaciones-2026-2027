// buscar-en-fichero.mjs <fichero> <regex> — líneas con coincidencia (salida a fichero)
import fs from 'node:fs'
const [f, rx] = process.argv.slice(2)
const re = new RegExp(rx, 'g')
const lines = fs.readFileSync(f, 'utf8').split('\n')
const hits = []
lines.forEach((l, i) => { if (re.test(l)) hits.push(`${i + 1}: ${l.trim().slice(0, 160)}`); re.lastIndex = 0 })
fs.writeFileSync('tools/out/fichero-busqueda.txt', hits.join('\n') || '(sin coincidencias)', 'utf8')
console.log('escrito tools/out/fichero-busqueda.txt ·', hits.length)
