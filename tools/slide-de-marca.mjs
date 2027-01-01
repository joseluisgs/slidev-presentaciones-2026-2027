// slide-de-marca.mjs <md> <marca> — nº de slide que contiene la marca
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const RAIZ = 'C:/Users/joseluisgs/Projects/Transparencias'
const req = createRequire(path.join(RAIZ, 'package.json'))
const P = req('@slidev/parser')
const parse = P.parse || P.default.parse

const md = process.argv[2]
const marca = process.argv[3]
const r = await parse(fs.readFileSync(path.join(RAIZ, md), 'utf8'))
const slides = (Array.isArray(r) ? r : r.slides).map(s => String(s.content || ''))
const nums = []
slides.forEach((c, i) => { if (c.includes(marca)) nums.push(i + 1) })
console.log(nums.join(',') || '(ninguna)')
