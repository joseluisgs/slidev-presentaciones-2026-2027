// copiar-capturas.mjs <desde> <hasta> <destino>  — copia light-N.png del rango
import fs from 'node:fs'
import path from 'node:path'

const [desde, hasta, destino] = process.argv.slice(2)
const ORIGEN = 'tools/capturas'
fs.mkdirSync(destino, { recursive: true })
let n = 0
for (let i = Number(desde); i <= Number(hasta); i++) {
  const src = path.join(ORIGEN, `light-${i}.png`)
  if (!fs.existsSync(src)) { console.log('falta', i); continue }
  fs.copyFileSync(src, path.join(destino, `light-${String(i).padStart(3, '0')}.png`))
  n++
}
console.log(`${n} capturas → ${destino}`)
