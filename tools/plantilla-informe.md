# Informe de maquetación — UD03 · Punto <N>

> **Formato obligatorio.** `<N>` = número del punto. Todo el markdown va en
> fences de **4 backticks**. **Los bloques L son EL PRODUCTO: no los recortes
> ni los resumas por prisa.** Si el punto pasa de **24 slides (32 denso, 34 máximo absoluto)**, dilo en §6 — no lo recortes.

## 1. Verificaciones (una línea por apartado)

- Fuentes: apunte `<fichero>` leído entero · voz: `tools/voz-ejemplo.md` · esqueleto: `ud03f/00-skeleton.md` + `ud03f/99-cierre.md`
- retos / glosarios / siglas / evaluación / `v-click` → **0 / 0 / 0 / 0 / 0**
- h2 duplicados contra `ud03f/` → **0** · fences >16 líneas → **0** · líneas >105 → **0** · prosa >350 → **0**
- slides que empiecen o acaben en código → **0**
- (todo ello lo comprueba `node tools/verificar-informe.mjs <informe> <apunte>` — ejecútalo y pega la salida)

## 2. Presupuesto

**<X> slides = portada + partida + <Y> contenido + 2 resumen** → total **12-24** · contenido **8-20**

🔴 **No se trunca para encajar.** El techo es un *aviso*, no una meta:
- Si el apunte da más contenido, **se escribe más** (denso hasta 34 como máximo absoluto, con motivo anotado).
- **Nunca se deja fuera contenido del apunte por falta de sitio.** Los complementos
  🔴/🟠 van a slides; solo los 🟡 se fusionan donde quepa.
- Si `Y > 20` → §6 solo para **anunciar** el exceso y dónde queda, **no para borrar**.

## 3. Cobertura del apunte (OBLIGATORIO: una fila por cada `###` del apunte)

| Sección del apunte | Cubierta en | Nota |
|---|---|---|
| 8.1.1 | L2 | |
| 8.1.2 | L3 | |
| … | | |

> **Si una sección del apunte no tiene bloque, dilo aquí explícitamente.** Es
> la única red que evita que falte contenido.

## 4. BLOQUES (el producto)

````markdown
### L0 · Portada del punto (no es laguna: patrón)
---
layout: section

---

<div class="ud-section-number">N</div>

# Título del punto

<div class="opacity-70">Coletilla ≤10 palabras</div>

### L1 · `## N · Punto de partida`
````

> **Reglas de los bloques:** L0 = portada con `layout: section`; L1 = `## N ·
> Punto de partida`; el resto = una idea por slide; el **ÚLTIMO** bloque
> **NO** lleva `---` final (lo aporta el cierre). **Ningún bloque repite el
> `## ` h2 del siguiente** (si lo haces, cada slide sale duplicada).

## 5. Correcciones K (VIEJO → NUEVO)

### K1 🔴 · <qué>
- **VIEJO:** …
- **NUEVO:** …

## 6. Recorte por presupuesto (solo si Y > 16)

Fusiones propuestas, con el material que se recupera.

## 7. Complementos fusionables (una línea cada uno)

- **C1** → L5: `<qué>` · recorta `<qué>` para que quepa

## 8. A medir y mitades listas (una línea cada uno)

- **MEDIR:** L2 (fence 13), L12
- **Mitades listas:** M1 = L4, M2 = L17
- **Diagramas:** L9 (cadena → `LR`, 5 nodos, etiquetas ≤13 chars con `<br/>`)
