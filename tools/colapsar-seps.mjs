// Colapsa separadores '---' consecutivos (slides fantasma §6.1-17) en todas las carpetas ud*f
import fs from 'node:fs'
import path from 'node:path'
const raiz = 'C:/Users/joseluisgs/Projects/Transparencias/tools/out'
const dirs = fs.readdirSync(raiz).filter((d) => /^(ud\d+|prog\d+|eds\d+)f$/.test(d) && fs.statSync(path.join(raiz, d)).isDirectory())
let cambios = 0
for (const sub of dirs) {
  const carpeta = path.join(raiz, sub)
  for (const f of fs.readdirSync(carpeta).filter((x) => x.endsWith('.md')).sort()) {
    const archivo = path.join(carpeta, f)
    const txt = fs.readFileSync(archivo, 'utf8')
    const antes = (txt.match(/^---[ \t]*$/gm) || []).length
    // racha de 2+ '---' consecutivos (con solo blanks entre ellos) → un solo '---'
    const nuevo = txt.replace(/^---[ \t]*\r?\n(?:(?:[ \t]*\r?\n)*---[ \t]*\r?\n)+/gm, '---\n')
    const despues = (nuevo.match(/^---[ \t]*$/gm) || []).length
    if (antes !== despues) {
      fs.writeFileSync(archivo, nuevo)
      console.log(`${sub}/${f}: ${antes} → ${despues} separadores`)
      cambios++
    }
  }
}
console.log(cambios ? `${cambios} fichero(s) corregidos` : 'sin separadores duplicados')
