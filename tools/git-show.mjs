// git-show.mjs <repo> <salida> <commit...> — vuelca los diffs en UTF-8 exacto (sin pasar por PowerShell)
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'

const [repo, salida, ...commits] = process.argv.slice(2)
let todo = []
for (const c of commits) {
  const buf = execFileSync('git', ['-C', repo, 'show', c, '--format=fuller', '--stat', '-p'], { encoding: 'buffer', maxBuffer: 32 * 1024 * 1024 })
  todo.push(buf.toString('utf8'))
}
fs.writeFileSync(salida, todo.join('\n\n' + '='.repeat(70) + '\n\n'), 'utf8')
console.log('escrito', salida, '· commits:', commits.length)
