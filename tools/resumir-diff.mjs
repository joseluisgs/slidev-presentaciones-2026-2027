// resumir-diff.mjs <in> <out> — líneas +/- de un diff, filtradas por regex opcional (argv[3])
import fs from 'node:fs'
const [ini, out] = process.argv.slice(2, 4)
const re = new RegExp(process.argv[4] || 'Resultado|Result\\b|Exito|Error\\b|closed|Errors\\/|repo|\\bval\\b|Result<', 'i')
const lines = fs.readFileSync(ini, 'utf8').split('\n').map(l => l.replace(/\x1b\[[0-9;]*m/g, ''))
const sel = lines.filter(l => (l.startsWith('+') || l.startsWith('-')) && !l.startsWith('+++') && !l.startsWith('---') && re.test(l))
fs.writeFileSync(out, sel.join('\n'), 'utf8')
console.log('escrito', out, '·', sel.length, 'lineas')
