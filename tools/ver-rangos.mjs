// ver-rangos.mjs — varios rangos de líneas de golpe: node ver-rangos.mjs <md> 5596-5602 5830-5850 ...
import fs from 'node:fs'
const [f, ...rangos] = process.argv.slice(2)
const lines = fs.readFileSync(f, 'utf8').split('\n')
const out = []
for (const r of rangos) {
  const [a, b] = r.split('-').map(Number)
  out.push(`===== ${a}-${b} =====`)
  for (let i = a - 1; i <= b - 1 && i < lines.length; i++) out.push(`${i + 1}: ${lines[i]}`)
}
fs.writeFileSync('tools/out/contexto-linea.txt', out.join('\n'), 'utf8')
console.log('escrito ·', rangos.length, 'rangos')
