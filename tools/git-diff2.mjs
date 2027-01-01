// git-diff2.mjs — diff completo a fichero (debug incluido)
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
const repo = process.argv[2] || '.'
const ruta = process.argv[3]
const salida = process.argv[4] || 'tools/out/diff-actual.txt'
const args = ['-C', repo, 'diff', '-U0', '--no-color', '--']
if (ruta) args.push(ruta)
console.log('args:', args.join(' '))
const buf = execFileSync('git', args, { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 })
fs.writeFileSync(salida, buf.toString('utf8'), 'utf8')
console.log('bytes:', buf.length, '→', salida)
