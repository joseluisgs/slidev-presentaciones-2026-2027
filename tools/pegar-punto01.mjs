// Extrae los bloques L0-Ln de un informe prep-ud03-puntoNN.md (sección 4) y
// los concatena en orden → tools/ud03f/NN-puntoNN.md
// Uso: node tools/pegar-punto.mjs <informe.md> <salida.md>
import fs from 'node:fs'

const informe = process.argv[2]
const salida = process.argv[3]
if (!informe || !salida) { console.log('uso: node pegar-punto.mjs <informe> <salida>'); process.exit(2) }

const txt = fs.readFileSync(informe, 'utf8')
// Localiza la sección de LAGUNAS por su primer bloque ### L0 (los informes
// renumeran las secciones: no se puede cortar por número de sección).
const ini = txt.search(/^### L0\b/m)
if (ini < 0) { console.log('no se encontró ningún bloque ### L0'); process.exit(1) }
// el fin es el siguiente encabezado de sección numerado (## 6. …); los títulos
// de slide (## 3 · …) van dentro de fences y no casan con ese patrón.
const resto = txt.slice(ini)
const mFin = resto.search(/\n## \d+\.\s/)
const seccion = mFin < 0 ? resto : resto.slice(0, mFin)

// recorre encabezados ### LN y toma su fence de 4 backticks
const partes = []
const re = /### L(\d+)[^\n]*\n+````markdown\n([\s\S]*?)````/g
let m
while ((m = re.exec(seccion)) !== null) partes.push({ n: +m[1], md: m[2] })

partes.sort((a, b) => a.n - b.n)

// Muchos informes hacen que cada bloque termine con `---` + el h2 de la
// SIGUIENTE slide. Si el bloque siguiente empieza con ese mismo h2, ese remate
// duplica la slide (una con solo el título y otra con el contenido) → se corta.
for (let i = 0; i < partes.length - 1; i++) {
  const md = partes[i].md.trimEnd()
  const m = md.match(/\n---[ \t]*\n+(## [^\n]+)$/)
  if (m && partes[i + 1].md.trimStart().startsWith(m[1])) {
    partes[i].md = md.slice(0, m.index)
  }
}

console.log('bloques extraídos:', partes.map((p) => p.n).join(','))

const deck = partes.map((p) => p.md.replace(/\s+$/, '')).join('\n---\n') + '\n'
fs.writeFileSync(salida, deck)
const h2 = (deck.match(/^## /gm) || []).length
const seps = (deck.match(/^---$/gm) || []).length
console.log(`→ ${salida.split('/').pop()} · ${deck.split('\n').length} líneas · h2: ${h2} · separadores: ${seps}`)
