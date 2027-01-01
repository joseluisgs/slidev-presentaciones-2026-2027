// listar-capturas.mjs — lista los PNG de capturas con fecha reciente
import fs from 'node:fs'
const dir = 'tools/capturas'
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.png')) : []
files.sort()
console.log(files.length, 'capturas')
console.log(files.join('\n'))
