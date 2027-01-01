// ver-slide.mjs — imprime una slide concreta de un fragmento (numeración del parser).
// Uso: node tools/ver-slide.mjs <fragmento.md> <n> [m]
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const RAIZ = 'C:/Users/joseluisgs/Projects/Transparencias'
const req = createRequire(path.join(RAIZ, 'package.json'))
const P = req('@slidev/parser')
const parse = P.parse || P.default.parse

// mismo normalizado que dwes04f-build.mjs: los '---' sueltos entre blancos
const esClave = (s) => /^[A-Za-z_][\w-]*\s*:/.test(s.trim())
function normBlancos(txt) {
  const l = txt.split('\n')
  const out = []
  for (let i = 0; i < l.length; i++) {
    if (l[i].trim() === '---' && i > 0) {
      let j = i + 1; while (j < l.length && !l[j].trim()) j++
      let k = i - 1; while (k >= 0 && !l[k].trim()) k--
      const fmOpen = j < l.length && esClave(l[j])
      const fmClose = k >= 0 && esClave(l[k])
      if (!fmOpen && !fmClose) {
        if (out.length && out[out.length - 1].trim() !== '') out.push('')
        out.push('---')
        while (i + 1 < l.length && !l[i + 1].trim()) i++
        out.push('')
        continue
      }
    }
    out.push(l[i])
  }
  return out.join('\n')
}

const f = process.argv[2]
const desde = +(process.argv[3] || 1)
const hasta = +(process.argv[4] || desde)
const txt = normBlancos(fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/\r\n/g, '\n'))
const r = await parse(txt)
const slides = Array.isArray(r) ? r : r.slides
for (let i = desde; i <= hasta && i <= slides.length; i++) {
  const s = slides[i - 1]
  console.log(`\n========== slide ${i}/${slides.length} ==========`)
  const fm = s.frontmatter || {}
  if (Object.keys(fm).length) console.log('<!-- frontmatter:', JSON.stringify(fm), '-->')
  console.log(String(s.content).trim())
}
