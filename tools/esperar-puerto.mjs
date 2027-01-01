// esperar-puerto.mjs <puerto> [maxSegundos] — espera a que alguien escuche en el puerto
import net from 'node:net'

const puerto = Number(process.argv[2] || 3030)
const max = Number(process.argv[3] || 120)
const ini = Date.now()
const probar = () =>
  new Promise((ok) => {
    const s = net.connect({ port: puerto, host: 'localhost' })
    s.once('connect', () => { s.destroy(); ok(true) })
    s.once('error', () => ok(false))
  })

while (Date.now() - ini < max * 1000) {
  if (await probar()) {
    console.log(`:${puerto} escuchando tras ${Math.round((Date.now() - ini) / 1000)}s`)
    process.exit(0)
  }
  await new Promise((r) => setTimeout(r, 1000))
}
console.log(`:${puerto} no escucha tras ${max}s`)
process.exit(1)
