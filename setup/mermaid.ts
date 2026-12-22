import { defineMermaidSetup } from '@slidev/types'

declare const __UD_EXPORT_DARK__: boolean

/**
 * Configuración de Mermaid para todo el módulo.
 * Los colores entran POR CONFIGURACIÓN (themeVariables) — el SVG vive en un
 * shadow root y el CSS externo no llega, así que aquí no hay JS de retoques.
 * Doc: https://sli.dev/custom/config-mermaid
 */
export default defineMermaidSetup(() => {
  // El setup corre en el navegador: la exportación --dark y la auditoría
  // fijan el esquema ANTES de cargar, así que aquí sabemos el tema activo.
  const esOscuro = () => {
    if (typeof document === 'undefined') return false
    // 🔴 Exportación --dark: constante inyectada por vite.config (decision
    // ESTABLE sin depender del timing de emulateMedia, que llega tarde).
    if (typeof __UD_EXPORT_DARK__ !== 'undefined' && __UD_EXPORT_DARK__) return true
    const q = new URLSearchParams(location.search).get('color-schema')
    if (q) return q === 'dark'
    let ls = null
    try { ls = localStorage.getItem('slidev-color-schema') } catch { /* noop */ }
    // Ojo: Slidev escribe 'auto' como valor por defecto → solo decide si es
    // explícito; con 'auto' seguimos a html.dark / matchMedia.
    if (ls === 'dark') return true
    if (ls === 'light') return false
    if (document.documentElement.classList.contains('dark')) return true
    return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
  }
  // Mismo color de fondo que los bloques de código, MEDIDO del propio deck:
  // pre en claro = rgb(246,246,247) → #f6f6f7 · pre en oscuro = rgb(22,22,24)
  // → #161618 (los vars shiki viven inline en el pre, no en :root).
  const oscuro = esOscuro()
  const bgCodigo = oscuro ? '#161618' : '#f6f6f7'

  return {
    theme: 'base',
    startOnLoad: false,
    fontSize: '19px',
    securityLevel: 'loose',
    themeVariables: {
      fontFamily: "'Ubuntu', 'Segoe UI', sans-serif",
      fontSize: '19px',
      // Paleta del módulo (blurple #7289da)
      primaryColor: '#7289da',
      primaryTextColor: '#ffffff',
      primaryBorderColor: '#4967cf',
      // 🔴 Etiquetas de flecha: mermaid genera `.label{color:${nodeTextColor
      // || textColor}}` dentro del shadow root. Con `inherit` el color
      // HEREDA del host (.mermaid) y este del slide → texto oscuro en tema
      // claro y blanco en oscuro. Los nodos con `style ... color:#fff`
      // llevan inline !important y siguen blancos siempre.
      nodeTextColor: 'inherit',
      // 🔴 Mismo truco para `stateDiagram-v2`: sus etiquetas de transición
      // (`Add()`, `SaveChanges`…) usan `transitionLabelColor`, que por defecto
      // cae en `textColor` (fijo en #3c3c43) → texto casi negro sobre el
      // fondo `edgeLabelBackground` (ilegible en oscuro, "negro" en claro).
      // Con `inherit` heredan el color del tema, igual que nodeTextColor.
      // Solo lo usa stateDiagram (grep en mermaid): cero efecto en el resto
      // de diagramas ni en los módulos que no tengan stateDiagram.
      transitionLabelColor: 'inherit',
      // 🔴 `stateDiagram-v2`: el nombre del estado usa `stateLabelColor`, que por
      // defecto cae en `primaryTextColor` (#ffffff) → texto blanco sobre caja
      // blanca en el tema claro (medido: las etiquetas no se veían). Con
      // `currentColor` hereda el color de texto del slide en ambos temas.
      stateLabelColor: 'currentColor',
      // Los fondos anidados del estado compuesto tampoco deben pintarse:
      // la caja coge el fondo de la slide.
      compositeBackground: 'transparent',
      compositeTitleBackground: 'transparent',
      altBackground: 'transparent',
      // La caja tapa la flecha con el MISMO fondo que los bloques de código
      // del tema activo (khroma solo acepta hex/rgb/hsl/named: nada de var()).
      edgeLabelBackground: bgCodigo,
      secondaryColor: '#f6f6f7',
      secondaryTextColor: '#3c3c43',
      tertiaryColor: '#eef1fb',
      // 🔴 classDiagram: sus cajas usan mainBkg como relleno y, sin fijarlo, el
      // tema 'base' lo deriva de primaryColor (blurple) → clases rellenas de
      // azul. mainBkg TRANSPARENTE: la caja coge el fondo de la propia slide.
      // El texto va en currentColor: hereda el color de texto REAL del slide
      // (oscuro en claro, claro en oscuro) sin depender de esOscuro() ni de
      // cuándo se togglee el tema. Borde y líneas, en azul.
      mainBkg: 'transparent',
      classText: 'currentColor',
      lineColor: '#7289da',
      textColor: '#3c3c43',
      // 🔴 Mermaid 11 usa `look: neo` por defecto: añade drop-shadow (sombra/
      // blur) y borde con degradado a nodos y CAJAS (subgraphs). El estilo del
      // profesor: cajas SIN sombra, con una línea azul muy suave (1px).
      dropShadow: 'none',
      useGradient: false,
      nodeBorder: '#7289da',
      noteBkgColor: '#eef1fb',
      noteTextColor: '#3c3c43',
      noteBorderColor: '#7289da',
      clusterBkg: 'transparent',
      clusterBorder: '#7289da',
      actorBorder: '#7289da',
      // 🔴 Caja del participante («Sistema», «:ProductoRepository»…): el
      // profesor la quiere SOLO con recuadro, sin relleno, en claro y oscuro.
      actorBkg: 'transparent',
      actorTextColor: 'currentColor',
      // 🔴 `sequenceDiagram`: la pestaña de los fragmentos (`alt`, `loop`,
      // `par`, `opt`) se pintaba con relleno. El profesor la quiere SOLO con
      // recuadro (borde), en claro y en oscuro: fondo transparente y texto
      // heredando el color del slide.
      labelBoxBkgColor: '#7289da',
      labelBoxBorderColor: '#7289da',
      labelTextColor: '#ffffff',
      loopTextColor: 'currentColor',
      // Flechas del sequence: azul del módulo y texto heredando el tema
      // (con un gris fijo los mensajes quedaban casi invisibles en oscuro).
      signalColor: '#7289da',
      signalTextColor: 'currentColor',
      actorLineColor: '#8b8b93',
    },
  }
})
