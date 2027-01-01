// listar-slides.mjs <md> [desde] [hasta] — lista nº, título h2 y frontmatter de cada slide
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const RAIZ = 'C:/Users/joseluisgs/Projects/Transparencias'
const req = createRequire(path.join(RAIZ, 'package.json'))
const P = req('@slidev/parser')
const parse = P.parse || P.default.parse
const md = process.argv[2] || 'DWES/UD05-1.md'
const desde = Number(process.argv[3] || 1)
const hasta = Number(process.argv[4] || 99999)
const r = await parse(fs.readFileSync(path.join(RAIZ, md), 'utf8'))
const slides = Array.isArray(r) ? r : r.slides
console.log(`total ${slides.length}`)
slides.forEach((s, i) => {
  const n = i + 1
  if (n < desde || n > hasta) return
  const c = String(s.content || '').trim()
  const h = (c.match(/^#+\s+(.+)$/m) || [])[1] || '(sin título)'
  const fm = Object.keys(s.frontmatter || {}).length ? JSON.stringify(s.frontmatter).slice(0, 70) : ''
  console.log(`${String(n).padStart(3)} ${c.length < 5 ? '⚠ VACÍA ' : ''}${h}  ${fm}`)
})
