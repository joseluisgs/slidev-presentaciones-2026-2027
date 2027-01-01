// barrido-mermaid.mjs <deck.md> — barrido estático de etiquetas de arista con ( ) * sin comillar
// (trampa 12b: rompen el parse y el visual-check no los ve → el export falla)
import fs from 'node:fs'

const f = process.argv[2]
if (!f) { console.log('uso: node barrido-mermaid.mjs <deck.md>'); process.exit(1) }
const lines = fs.readFileSync(f, 'utf8').split('\n')

let dentro = false
const problemas = []
lines.forEach((l, i) => {
  if (/^\s*```mermaid/.test(l)) { dentro = true; return }
  if (dentro && /^\s*```/.test(l)) { dentro = false; return }
  if (!dentro) return
  // etiqueta de arista |...| sin comillar que contenga ( ) o *
  const m = l.match(/\|([^"`]*[()*][^"`]*)\|/)
  if (m && !/^\s*\|"?[^|]*[()*][^|]*"?\s*\|/.test(l.replace(/`/g, ''))) {
    problemas.push(`${i + 1}: ${l.trim().slice(0, 120)}`)
  }
})

if (problemas.length) {
  console.log(`⚠ ${problemas.length} etiqueta(s) sospechosa(s) en ${f} — ponlas entre comillas (-->|"GetAll()"|):`)
  problemas.forEach(p => console.log(' ', p))
  process.exit(1)
}
console.log(`OK · sin etiquetas con ( ) * sin comillar en ${f}`)
