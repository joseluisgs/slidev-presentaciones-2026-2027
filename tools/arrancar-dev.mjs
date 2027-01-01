// arrancar-dev.mjs <script-npm> <marca-del-title> — lanza un dev desacoplado e informa del puerto nuevo
import { spawn } from 'node:child_process'

const script = process.argv[2]
const marca = process.argv[3]
if (!script || !marca) { console.log('uso: node arrancar-dev.mjs <script> <marca>'); process.exit(1) }

const cwd = 'C:/Users/joseluisgs/Projects/Transparencias'
const opt = { cwd, detached: true, stdio: 'ignore', shell: true, windowsHide: true }
const espera = (ms) => new Promise(r => setTimeout(r, ms))
async function vivo(p) {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 1200)
    const r = await fetch(`http://localhost:${p}/`, { signal: ctrl.signal })
    clearTimeout(t)
    if (r.status >= 500) return false
    const html = await r.text()
    return html.includes(marca)
  } catch { return false }
}

const snapshot = new Set()
for (let p = 3030; p <= 3050; p++) {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 700)
    await fetch(`http://localhost:${p}/`, { signal: ctrl.signal }).then(r => { if (r.status < 500) snapshot.add(p) }).catch(() => {})
    clearTimeout(t)
  } catch {}
}
console.log('puertos vivos antes:', [...snapshot].join(',') || 'ninguno')

spawn(`npm run ${script}`, opt).unref()

const t0 = Date.now()
while (Date.now() - t0 < 70000) {
  for (let p = 3030; p <= 3055; p++) {
    if (snapshot.has(p)) continue
    if (await vivo(p)) { console.log(`${script} disponible en http://localhost:${p}`); process.exit(0) }
  }
  await espera(1000)
}
console.log('TIMEOUT: no se detecto el dev de', script)
process.exit(1)
