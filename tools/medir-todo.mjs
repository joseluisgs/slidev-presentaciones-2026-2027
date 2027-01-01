import fs from 'node:fs'
import { createRequire } from 'node:module'
const req = createRequire('C:/Users/joseluisgs/Projects/Transparencias/package.json')
const { chromium } = req('playwright-chromium')

const TOTAL = Number(process.argv[2] || 310)
const browser = await chromium.launch({ args: ['--no-proxy-server'] })
const ctx = await browser.newContext({ viewport: { width: 980, height: 552 } })
const page = await ctx.newPage()

const resultados = []
for (let n = 1; n <= TOTAL; n++) {
  try {
    await page.goto(`http://[::1]:3030/${n}?clicks=99`, { waitUntil: 'domcontentloaded', timeout: 30000 })
    // esperar h2 + mermaid si lo hay
    await page.waitForFunction(() => {
      const p = document.elementFromPoint(window.innerWidth / 2, 140)
      const pg = p && p.closest('.slidev-page')
      return !!(pg && pg.querySelector('h1, h2'))
    }, { timeout: 15000 }).catch(() => {})
    const tieneMermaid = await page.evaluate(() => {
      const p = document.elementFromPoint(window.innerWidth / 2, 140)
      const pg = p && p.closest('.slidev-page')
      return !!(pg && pg.querySelector('.mermaid'))
    })
    if (tieneMermaid) {
      await page.waitForFunction(() => {
        const p = document.elementFromPoint(window.innerWidth / 2, 140)
        const pg = p && p.closest('.slidev-page')
        const host = pg && pg.querySelector('.mermaid')
        return !!(host && host.shadowRoot && host.shadowRoot.querySelector('svg'))
      }, { timeout: 20000 }).catch(() => {})
    }
    await page.waitForTimeout(400)
    const r = await page.evaluate(() => {
      const punto = document.elementFromPoint(window.innerWidth / 2, 140)
      const pg = punto && punto.closest('.slidev-page')
      if (!pg) return { error: 'sin page' }
      const h2 = pg.querySelector('h1, h2')
      const footer = document.querySelector('.ud-brand-footer')
      const pieTop = footer ? footer.getBoundingClientRect().top : 552
      const SEL = 'h1,h2,h3,p,li,pre,table,img,a,.mermaid,[class*="ud-"]'
      const items = [...pg.querySelectorAll(SEL)].filter((e) => {
        if (e.closest && e.closest('.ud-brand-footer')) return false
        if (e.closest && e.closest('h1, h2, h3')) return false
        if (e.classList && (e.classList.contains('slidev-layout') || e.classList.contains('slidev-page'))) return false
        const cs = getComputedStyle(e)
        if (cs.display === 'none' || cs.visibility === 'hidden') return false
        const rr = e.getBoundingClientRect()
        return rr.width > 0 && rr.height > 0
      })
      const h2b = h2 ? h2.getBoundingClientRect().bottom : 0
      let minTop = Infinity, maxBot = -Infinity, ult = null
      for (const e of items) {
        if (e === h2) continue
        const rr = e.getBoundingClientRect()
        if (rr.top < minTop) minTop = rr.top
        if (rr.bottom > maxBot) { maxBot = rr.bottom; ult = e }
      }
      const enCodigo = ult ? !!ult.closest('.slidev-code-wrapper') || ult.tagName === 'PRE' || (ult.classList && ult.classList.contains('mermaid')) : false
      const esTip = ult ? !!(ult.classList && /ud-tip|ud-real|ud-card|concept/.test(ult.className)) : false
      return {
        titulo: h2 ? h2.innerText.replace(/\s+/g, ' ').slice(0, 46) : '?',
        topGap: Number.isFinite(minTop) ? Math.round(minTop - h2b) : null,
        gap: Math.round(pieTop - maxBot),
        alto: Number.isFinite(minTop) ? Math.round(maxBot - minTop) : null,
        ultimo: ult ? (ult.tagName.toLowerCase() + (typeof ult.className === 'string' && ult.className ? '.' + ult.className.split(/\s+/)[0] : '')) : '?',
        enCodigo,
        esTip,
      }
    })
    resultados.push({ n, ...r })
  } catch (e) {
    resultados.push({ n, error: String(e.message).slice(0, 80) })
  }
  if (n % 25 === 0) console.error(`… ${n}/${TOTAL}`)
}

fs.writeFileSync('C:/Users/joseluisgs/Projects/Transparencias/tools/medicion-total.json', JSON.stringify(resultados, null, 1))
const ok = resultados.filter((r) => !r.error)
console.log(`\nmedidas: ${ok.length}/${TOTAL}`)
// desequilibrio: hueco arriba mucho mayor que abajo → contenido pegado abajo
const malos = ok.filter((r) => r.topGap != null && r.topGap - r.gap > 40).sort((a, b) => (b.topGap - b.gap) - (a.topGap - a.gap))
console.log(`\n=== DESEQUILIBRADOS (topGap - gap > 40): ${malos.length} ===`)
for (const f of malos) console.log(`${String(f.n).padStart(3)} · top=${String(f.topGap).padStart(3)} gap=${String(f.gap).padStart(3)} alto=${String(f.alto).padStart(3)} · ${f.enCodigo ? 'CÓDIGO' : f.esTip ? 'tip' : f.ultimo} · ${f.titulo}`)
const hueco = ok.filter((r) => r.topGap != null && r.topGap > 120).sort((a, b) => b.topGap - a.topGap)
console.log(`\n=== topGap > 120: ${hueco.length} ===`)
for (const f of hueco) console.log(`${String(f.n).padStart(3)} · top=${String(f.topGap).padStart(3)} gap=${String(f.gap).padStart(3)} · ${f.enCodigo ? 'CÓDIGO' : f.esTip ? 'tip' : f.ultimo} · ${f.titulo}`)
await browser.close()
