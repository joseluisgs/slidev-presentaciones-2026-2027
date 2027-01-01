// Mata el proceso que escucha en el puerto dado y lo deja libre
// Uso: node tools/matar-puerto.mjs <puerto>
import { execSync } from 'node:child_process'

const puerto = process.argv[2] || '3030'
if (!/^\d+$/.test(puerto)) { console.log('puerto no válido'); process.exit(2) }

let pids = new Set()
try {
  const out = execSync('netstat -ano', { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  for (const linea of out.split('\n')) {
    // Windows en español: el estado es ESCUCHANDO (no LISTENING)
    if (!/(LISTENING|ESCUCHANDO)/i.test(linea)) continue
    if (!new RegExp(':' + puerto + '\\s').test(linea)) continue
    const pid = linea.trim().split(/\s+/).pop()
    if (/^\d+$/.test(pid)) pids.add(pid)
  }
} catch (e) {
  console.log('netstat falló:', e.message)
}

if (!pids.size) { console.log(`nadie escucha en :${puerto}`); process.exit(0) }

for (const pid of pids) {
  try {
    execSync(`taskkill /PID ${pid} /T /F`, { encoding: 'utf8' })
    console.log(`matado PID ${pid} (puerto ${puerto})`)
  } catch (e) {
    console.log(`no se pudo matar ${pid}:`, e.message.split('\n')[0])
  }
}
