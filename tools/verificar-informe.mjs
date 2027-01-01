// Verifica un informe de B de una sola pasada: formato de bloques, trampas
// de contenido y COBERTURA del apunte.
// Uso: node tools/verificar-informe.mjs <informe.md> <apunte.md>
import fs from 'node:fs'
import path from 'node:path'

const [informe, apunte] = process.argv.slice(2)
if (!informe || !apunte) { console.log('uso: node verificar-informe.mjs <informe> <apunte>'); process.exit(2) }

const txt = fs.readFileSync(informe, 'utf8')
const ap = fs.readFileSync(apunte, 'utf8')
const frag = 'C:/Users/joseluisgs/Projects/Transparencias/tools/ud03f'
const fallos = []
const aviso = []
const ok = (c, m) => (c ? null : fallos.push(m))

// ── bloques ──────────────────────────────────────────────────────────────
const bloques = [...txt.matchAll(/### L(\d+)[^\n]*\n+````markdown\n([\s\S]*?)````/g)]
  .map((m) => ({ n: +m[1], md: m[2] }))
ok(bloques.length > 0, `no se extrajo ningún bloque (¿fence de 4 backticks?)`)
console.log(`bloques: ${bloques.length} (L0..L${bloques.length - 1})`)

for (let i = 0; i < bloques.length; i++) {
  const { n, md } = bloques[i]
  const primera = md.trim().split('\n')[0]
  const esPortada = n === 0
  if (!esPortada && !primera.startsWith('## ')) fallos.push(`L${n}: no empieza por "## " (empieza por "${primera.slice(0, 40)}")`)
  if (esPortada && !md.includes('layout: section')) fallos.push(`L0: no lleva layout: section`)

  // riesgo de duplicado: el bloque termina en "---" + el h2 del siguiente.
  // pegar-punto01.mjs recorta ese remate automáticamente, así que es aviso.
  if (i < bloques.length - 1) {
    const sig = bloques[i + 1].md.trim().split('\n')[0]
    const m = md.trimEnd().match(/---\s*\n(## [^\n]+)$/)
    if (m && m[1] === sig) aviso.push(`L${n}: remate "---" + h2 de L${bloques[i + 1].n} (lo recorta el pegar)`)
  }

  // trampas dentro del bloque: las reglas de línea aplican al CÓDIGO (fences)
  const lineas = md.split('\n')
  let dentro = false, cuenta = 0
  for (const l of lineas) {
    if (/^(```|~~~)/.test(l)) { dentro = !dentro; cuenta = 0; continue }
    if (dentro) {
      cuenta++
      if (l.length > 105) aviso.push(`L${n}: línea de código de ${l.length} chars >105`)
      if (cuenta > 16) { fallos.push(`L${n}: fence de más de 16 líneas`); break }
    } else if (l.length > 350 && !/^\|/.test(l)) {
      aviso.push(`L${n}: prosa de ${l.length} chars >350`)
    }
  }
  if (/```(razor|cshtml|csharp|bash|xml|text|java|powershell|html|javascript|css|json)\b/.test(md) === false && /```[a-z]+/.test(md)) {
    const langs = [...md.matchAll(/^```(\w+)/gm)].map((x) => x[1])
    const malos = langs.filter((l) => !['razor', 'csharp', 'bash', 'xml', 'text', 'java', 'powershell', 'mermaid', 'html', 'javascript', 'css', 'json', ''].includes(l))
    if (malos.length) aviso.push(`L${n}: lenguajes fuera del bundle de Shiki: ${malos.join(', ')}`)
  }
}

// ── contenido prohibido ──────────────────────────────────────────────────
const todo = bloques.map((b) => b.md).join('\n')
const prohibidos = [
  ['reto', /\b[Rr]eto\b/], ['glosario', /Glosario/], ['siglas internas', /\b(PROG|EDS|DWES)\b/],
  ['evaluación', /\b(examen|preguntan|evaluaci[oó]n|según el profesor|reglas del profesor)\b/i],
  ['v-click en md', /v-click/], ['magic-move', /magic-move/], ['anglicismo fixture', /\bfixture\b/i],
]
for (const [nombre, re] of prohibidos) if (re.test(todo)) fallos.push(`contenido prohibido: ${nombre}`)

// ── h2 duplicados contra los fragmentos ya montados ──────────────────────
// se excluye el propio fragmento de este punto (si ya se pegó, todos sus
// h2 "duplicarían" los del informe): prep-ud03-punto07.md → 07-punto07.md
const mPropio = path.basename(informe).match(/punto(\d+)/)
const propio = mPropio ? `${mPropio[1]}-punto${mPropio[1]}.md` : ''
const h2nuevos = [...todo.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim())
const h2viejos = []
for (const f of fs.readdirSync(frag).filter((x) => x.endsWith('.md') && x !== propio)) {
  for (const m of fs.readFileSync(path.join(frag, f), 'utf8').matchAll(/^## (.+)$/gm)) h2viejos.push(m[1].trim())
}
const dup = h2nuevos.filter((h) => h2viejos.includes(h))
if (dup.length) fallos.push(`h2 duplicados contra ud03f/: ${[...new Set(dup)].join(' | ')}`)
console.log(`h2 nuevos: ${h2nuevos.length} · duplicados: ${dup.length}`)

// ── cobertura: cada ### del apunte debe aparecer en el informe ────────────
// (las secciones del RETO quedan excluidas: no van al deck, §7.1)
const iReto = ap.search(/^#{2}\s+.*[Rr]eto/m)
const cuerpo = iReto >= 0 ? ap.slice(0, iReto) : ap
const secciones = [...cuerpo.matchAll(/^#{2,4}\s+((?:\d+\.)+\d+)\.?\s/gm)].map((m) => m[1])
const faltan = [...new Set(secciones)].filter((s) => !txt.includes(s))
console.log(`secciones del apunte: ${new Set(secciones).size} · sin mencionar: ${faltan.length}`)
if (faltan.length) fallos.push(`COBERTURA: secciones del apunte no mencionadas → ${faltan.join(', ')}`)

// ── presupuesto ──────────────────────────────────────────────────────────
const total = bloques.length
if (total < 12 || total > 22) aviso.push(`presupuesto: ${total} slides (12-20; denso hasta 22)`)

console.log('')
if (aviso.length) { console.log('AVISOS:'); for (const a of aviso) console.log('  ⚠ ' + a) }
if (fallos.length) { console.log('FALLOS:'); for (const f of fallos) console.log('  ✗ ' + f); process.exit(1) }
console.log('RESULTADO: OK (0 fallos)')
