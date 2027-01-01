// estilo-en-rango.mjs <md> <desde> <hasta> <regex> — líneas con estilo en el rango
import fs from 'node:fs'
const [f, d, h, rx] = process.argv.slice(2)
const lines = fs.readFileSync(f, 'utf8').split('\n')
const re = new RegExp(rx, 'g')
const out = []
for (let i = parseInt(d, 10) - 1; i < parseInt(h, 10) - 1 && i < lines.length; i++) {
  if (re.test(lines[i])) out.push(`${i + 1}: ${lines[i].trim()}`)
  re.lastIndex = 0
}
fs.writeFileSync('tools/out/fichero-busqueda.txt', out.join('\n') || '(ninguno)', 'utf8')
console.log(out.length, 'coincidencias')
