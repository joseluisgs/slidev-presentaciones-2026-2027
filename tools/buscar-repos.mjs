// buscar-repos.mjs — carpetas .git bajo C:/Users/joseluisgs (profundidad 3, sin AppData ni cachés)
import fs from 'node:fs'
import path from 'node:path'

const raiz = 'C:/Users/joseluisgs'
const saltar = new Set(['AppData', '.cache', 'node_modules', '.vscode', 'scoop', 'scoop-shims', '.local', '.npm', '.nuget', '.dotnet', 'Documents', 'Pictures', 'Videos', 'Music', 'Desktop', 'Favorites', 'Links', 'Saved Games', 'Searches', 'Contacts', 'OneDrive'])
const profundidadMax = 3
const encontrados = []

function walk(dir, prof) {
  if (prof > profundidadMax) return
  let items
  try { items = fs.readdirSync(dir, { withFileTypes: true }) } catch { return }
  for (const it of items) {
    if (!it.isDirectory()) continue
    if (saltar.has(it.name)) continue
    const full = path.join(dir, it.name)
    if (fs.existsSync(path.join(full, '.git'))) { encontrados.push(full); continue }
    walk(full, prof + 1)
  }
}
walk(raiz, 0)
fs.writeFileSync('tools/out/fichero-busqueda.txt', encontrados.join('\n') || '(ninguno)', 'utf8')
console.log('repos encontrados:', encontrados.length)
