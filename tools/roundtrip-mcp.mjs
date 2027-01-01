// Análisis: ¿qué cambiaria nuestro .md si lo reescribe el MCP de Slidev?
// (el MCP hace parse del fichero entero -> prettifySlide de la slide tocada -> stringify de TODO)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const parser = await import(pathToFileURL(path.join(raiz, 'node_modules/@slidev/parser/dist/fs.mjs')).href)

const decks = process.argv.slice(2).filter((a) => a !== '--prettify')
const conPrettify = process.argv.includes('--prettify')
if (!decks.length) {
  console.log('Uso: node tools/roundtrip-mcp.mjs PROG/UD01.md [otro.md ...]')
  process.exit(1)
}

for (const rel of decks) {
  const abs = path.join(raiz, rel)
  const original = fs.readFileSync(abs, 'utf8')
  const md = await parser.load({}, abs)
  const norm = (p) => String(p).replace(/\\/g, '/')
  const archivo = md.markdownFiles[norm(abs)] ?? Object.values(md.markdownFiles).find((m) => norm(m.filepath) === norm(abs))
  if (!archivo) { console.log(`\n=== ${rel} ===\n  claves: ${JSON.stringify(Object.keys(md.markdownFiles))}`); continue }
  const regenerado = parser.stringify(archivo)

  const a = original.replace(/\r\n/g, '\n').split('\n')
  const b = regenerado.replace(/\r\n/g, '\n').split('\n')
  const iguales = original.replace(/\r\n/g, '\n') === regenerado.replace(/\r\n/g, '\n')

  // diff lineal simple (LCS ingenuo por prefijo/sufijo comunes)
  let ini = 0
  while (ini < a.length && ini < b.length && a[ini] === b[ini]) ini++
  let finA = a.length - 1, finB = b.length - 1
  while (finA >= ini && finB >= ini && a[finA] === b[finB]) { finA--; finB-- }

  console.log(`\n=== ${rel} ===`)
  console.log(`  slides: ${md.slides.length} · original: ${a.length} líneas · regenerado: ${b.length} líneas`)
  console.log(iguales ? '  ROUNDTRIP: IDÉNTICO (el guardado no tocaría nada)' : `  ROUNDTRIP: CAMBIA → diff de ${a.length - ini - (a.length - 1 - finA)} / ${b.length - ini - (b.length - 1 - finB)} líneas (borradas / añadidas)`)
  if (!iguales) {
    console.log('  --- contexto del primer cambio (línea ' + (ini + 1) + ') ---')
    for (let i = Math.max(0, ini - 2); i <= Math.min(Math.max(finA, finB) + 2, Math.max(a.length, b.length) - 1); i++) {
      const oa = a[i] !== undefined ? a[i] : '<fin>'
      const ob = b[i] !== undefined ? b[i] : '<fin>'
      console.log(`   ${oa === ob ? '  ' : '!= '} ${i + 1}: ${JSON.stringify(oa)}${oa === ob ? '' : '  →  ' + JSON.stringify(ob)}`)
      if (i - ini > 12) break
    }
  }
}
