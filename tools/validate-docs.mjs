#!/usr/bin/env node
/**
 * validate-docs.mjs — Valida documentos .md contra las reglas de AGENTS.md y CHECKLIST-DOCS.md
 *
 * Uso:
 *   node validate-docs.mjs                    # Validar temas y README de UD00, UD01, UD02 y UD03
 *   node validate-docs.mjs --file 01-*.md     # Validar uno o varios archivos
 *   node validate-docs.mjs --dir UD02         # Solo validar una carpeta
 */

import { readdir, readFile, stat } from "node:fs/promises";
import { join, resolve, basename } from "node:path";

// ── Colores prohibidos en Mermaid ──────────────────────────────────────────────
const FORBIDDEN_COLORS = [
  "#e1f5ff", "#e1ffe1", "#1B5E20", "#0D47A1", "#E65100", "#C62828",
  "#1565C0", "#1976D2", "#2E7D32", "#388E3C", "#43A047", "#B71C1C",
  "#D32F2F", "#6A1B9A", "#8BC34A", "#FFEB3B", "#00BCD4", "#795548"
];

const VALID_COLORS = ["#4CAF50", "#f44336", "#2196F3", "#FF9800", "#9C27B0", "#607D8B"];

// ── Colores CSS que Mermaid renderiza como string ──────────────────────────────
// Estos colores Mermaid los acepta porque los usa el propio Mermaid para temas default
const MERMAID_ACCEPTED_COLORS = [
  "#E8F5E9", "#C8E6C9", "#A5D6A7", "#81C784", "#66BB6A", "#4CAF50", "#388E3C", "#2E7D32", "#1B5E20",
  "#E3F2FD", "#BBDEFB", "#90CAF9", "#64B5F6", "#42A5F5", "#2196F3", "#1976D2", "#1565C0", "#0D47A1",
  "#FFF3E0", "#FFE0B2", "#FFCC80", "#FFB74D", "#FFA726", "#FF9800", "#FB8C00", "#F57C00", "#EF6C00", "#E65100",
  "#F3E5F5", "#E1BEE7", "#CE93D8", "#BA68C8", "#AB47BC", "#9C27B0", "#7B1FA2", "#6A1B9A", "#4A148C",
  "#ECEFF1", "#CFD8DC", "#B0BEC5", "#90A4AE", "#78909C", "#607D8B", "#546E7A", "#455A64", "#37474F", "#263238",
  "#FFCDD2", "#EF9A9A", "#E57373", "#EF5350", "#E53935", "#D32F2F", "#C62828", "#B71C1C",
  "#F8BBD0", "#F48FB1", "#F06292", "#EC407A", "#D81B60", "#C2185B", "#AD1457", "#880E4F",
];

// ── Mayúsculas injustificadas en títulos (norma del castellano) ───────────────
// Regla documentada en AGENTS.md: caja baja salvo primera palabra, nombres
// propios, tecnologías y siglas. Se emite como warning (no error).
const TITLECASE_KEEP = new Set((
  "git github gitkraken gitlens gitflow githubflow sourcetree jetbrains rider " +
  "intellij idea visual studio code net java kotlin python typescript ruby php " +
  "scala rust swift sql html css docker linux ubuntu debian fedora arch macos " +
  "windows powershell tiobe roslyn clr jit jvm jdk sdk nuget scrum kanban xp " +
  "extreme programming semantic versioning trunk based development framework rad " +
  "case devops ux ui qa quality assurance cli ssh https gradle common language " +
  "runtime computer aided intellisense codeowners npm dotnet resharper fira " +
  "cascadia bash homebrew desktop graph flow node chocolatey scoop winget tower " +
  "toolbox app xcode eclipse netbeans pycharm webstorm clion microsoft oracle " +
  "android ana carlos alumno colaborador just oh my posh nerd fonts pages " +
  "actions protection rules mermaid class diagram"
).split(/\s+/));

const RE_ROMAN = /^(?:X{1,3}|IX|IV|V?I{0,3})\.?$/i;
const RE_SIGLA = /^[A-ZÁÉÍÓÚÑ]{2,}s?$/;
const RE_LETRA = /^[A-ZÁÉÍÓÚÑ]$/;
const RE_NUM = /^\d+(?:\.\d+)*\.?$/;
const RE_INTERNAL = /[A-ZÁÉÍÓÚÑ].*[A-ZÁÉÍÓÚÑ]/;

/** Devuelve las palabras con mayúscula injustificada de un título. */
function unjustifiedCaps(title) {
  const clean = title
    .replace(/[`*_]/g, "")
    .replace(/^\d+(?:\.\d+)*\.?\s*/, "")
    .replace(/\(.*?\)/g, " ");
  const words = clean.split(/\s+/).filter(Boolean);
  let first = true;
  const offenders = [];
  for (const w of words) {
    const bare = w.replace(/^[¿¡("'`*]+/, "").replace(/[).,;:!?"'`*]+$/, "");
    if (!bare) continue;
    if (RE_NUM.test(bare) || RE_ROMAN.test(bare)) continue; // 1.2. I. II.
    if (first) { first = false; continue; }
    if (!/[A-ZÁÉÍÓÚÑ]/.test(bare[0])) continue;
    if (RE_LETRA.test(bare) || RE_SIGLA.test(bare) || RE_INTERNAL.test(bare)) continue;
    if (bare.includes("#") || bare.includes("+")) continue;
    if (TITLECASE_KEEP.has(bare.toLowerCase())) continue;
    offenders.push(bare);
  }
  return offenders;
}

// ── README: título del módulo intocable + listados a caja baja ────────────────
// Regla documentada en AGENTS.md (sección "Excepción: el README de cada unidad"):
//   - Línea 1: '# {Módulo} - NN - {Tema}'  → NUNCA se normaliza
//   - Línea 'UDNN. {Tema}. {Ciclo}. Curso {año}.' → NUNCA se normaliza
//   - TOC ancla (réplica del título) → NUNCA se normaliza
//   - Listados (Contenidos/Tutorial/YouTube) → SÍ a caja baja (norma RAE)
function validateReadme(lines, filePath) {
  const errors = [];
  const warnings = [];
  const err = msg => errors.push(msg);
  const warn = msg => warnings.push(msg);

  // 1. Título del módulo (línea 1)
  const l1 = (lines[0] || "").trim();
  const mTitle = l1.match(/^#\s+(.+?)\s+-\s+(\d{2})\s+-\s+(.+)$/);
  if (!mTitle) {
    err("README: La línea 1 debe ser '# {Módulo} - NN - {Tema}'");
  } else {
    const modulo = mTitle[1].trim();
    const tema = mTitle[3].trim();
    // El tema empieza en minúscula → alguien normalizó el título
    if (/^[a-záéíóúñü]/.test(tema)) {
      warn(`README: El tema del título ('${tema}') empieza en minúscula — el título del módulo NO se normaliza`);
    }
    // El nombre del módulo sin ninguna mayúscula → normalizado
    if (!/[A-ZÁÉÍÓÚÑ]/.test(modulo.slice(1))) {
      warn(`README: El nombre del módulo ('${modulo}') parece haberse pasado a caja baja — es nombre propio y NO se normaliza`);
    }
  }

  // 2. Línea de la unidad
  if (!lines.some(l => /^UD\d+/.test(l.trim()))) {
    warn("README: Falta la línea 'UDNN. {Tema}. {Ciclo}. Curso {año}.'");
  }

  // 3. Encabezado de resultados: si existe, debe llevar el texto y la caja estándar
  const resIdx = lines.findIndex(l => /^##\s+.*resultados de aprendizaje/i.test(l));
  if (resIdx !== -1) {
    const esperado = "## Resultados de Aprendizaje y Criterios de Evaluación";
    if (lines[resIdx].trim() !== esperado) {
      warn(`README: El encabezado de resultados debe ser '${esperado}' (línea ${resIdx + 1}) — encontrado '${lines[resIdx].trim()}'`);
    }
  }

  // 3. Listados (numerados y viñetas): SÍ a caja baja. Los enlaces #ancla se excluyen.
  for (let i = 0; i < lines.length; i++) {
    const link = lines[i].match(/^\s*(?:\d+\.\s+|-\s+)\[([\s\S]*?)\]\(([^)]*)\)\s*$/);
    if (!link) continue;
    if (link[2].startsWith("#")) continue; // TOC ancla = réplica del título
    const offenders = unjustifiedCaps(link[1]);
    if (offenders.length >= 1) {
      warn(`README: Mayúsculas injustificadas '${offenders.join("', '")}' en el enlace '${link[1].trim()}' (línea ${i + 1}) — los listados van a caja baja`);
    }
  }

  return { errors, warnings };
}

// ── Argumentos CLI ─────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const flags = {};
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--file" && args[i + 1]) flags.file = args[++i];
  if (args[i] === "--dir" && args[i + 1]) flags.dir = args[++i];
  if (args[i] === "--help") {
    console.log(`
Uso:
  node validate-docs.mjs                      # Validar temas y README de UD00, UD01, UD02 y UD03
  node validate-docs.mjs --file 01-fichero.md  # Validar uno o varios archivos
  node validate-docs.mjs --dir UD02            # Solo validar una carpeta`);
    process.exit(0);
  }
}

// ── Utilidades ─────────────────────────────────────────────────────────────────
function stripAnsi(str) {
  return str.replace(/\x1B\[[0-9;]*m/g, "");
}

function getFilePaths(dir) {
  return readdir(dir).then(names =>
    names
      .filter(n => /^\d{2}-.+\.md$/.test(n))
      .sort()
      .map(n => join(dir, n))
  );
}

// ── Función principal de validación ────────────────────────────────────────────
function validate(filePath, content) {
  const lines = content.split("\n");

  // README: reglas propias del módulo (título intocable + listados a caja baja)
  if (basename(filePath) === "README.md") {
    return validateReadme(lines, filePath);
  }

  const errors = [];
  const warnings = [];

  const err = msg => errors.push(msg);
  const warn = msg => warnings.push(msg);

  // ── 1. TOC ──────────────────────────────────────────────────────────────────
  // Primera línea debe ser TOC, NO # Title
  if (!/^\s*-\s*\[/.test(lines[0] || "")) {
    err("TOC: La primera línea NO es un ítem del TOC");
  }

  // Detectar si hay # Title antes del TOC (número de tema, "Práctica N:" o "Cuestionario...")
  const firstTocIdx = lines.findIndex(l => /^\s*-\s*\[/.test(l));
  if (firstTocIdx > 0) {
    // Hay algo antes del TOC — buscar # Title
    for (let i = 0; i < firstTocIdx; i++) {
      if (/^#\s+(?:\d+|Práctica\b|Cuestionario\b)/.test(lines[i])) {
        err("TOC: '# Title' aparece ANTES del TOC (línea " + (i + 1) + ")");
        break;
      }
    }
  }

  // TOC completo: todos los ## y ### del cuerpo deben estar en el TOC
  const tocLines = [];
  let tocLastIdx = -1; // índice 0-based de la última línea TOC
  let inTocZone = true; // solo leer TOC al inicio del archivo
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*-\s*\[/.test(lines[i])) {
      if (inTocZone) {
        tocLines.push(lines[i]);
        tocLastIdx = i;
      }
    } else if (inTocZone && lines[i].trim() !== "") {
      // Primera línea no-TOC, no-vacía = fin del TOC
      inTocZone = false;
    }
  }

  // Encabezados del cuerpo: solo nivel ## y ###, y saltando los bloques con ```:
  // un "## " dentro de un fence es un ejemplo de markdown, no un título.
  const bodyHeaders = [];
  let inFenceBody = false;
  for (let i = tocLastIdx + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { inFenceBody = !inFenceBody; continue; }
    if (inFenceBody) continue;
    const m = lines[i].match(/^(#{2,3})\s+/);
    if (m) {
      bodyHeaders.push({ level: m[1].length, text: lines[i], line: i + 1 });
    }
  }

  // Normalización común a ambos lados: entidades HTML, escapados markdown y
  // espacios colapsados, para comparar textos equivalentes como iguales.
  const normalizeTocText = s => s
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .replace(/\\([\[\]()<>])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

  // Texto del enlace del índice con regex CODICIOSA (admite ] dentro del
  // texto, p. ej. "4.2.1. El atributo [ApiController]").
  const tocTexts = tocLines
    .map(t => {
      const m = t.match(/^\s*-\s*\[(.+)\]\(#/);
      return m ? normalizeTocText(m[1]) : null;
    })
    .filter(t => t !== null);

  // Sincronía índice ↔ cuerpo: igualdad estricta del texto COMPLETO de la
  // cabecera (numeración incluida). Si el cuerpo renumera y el índice no, el
  // enlace apunta a ninguna parte, así que la numeración también se compara.
  for (const h of bodyHeaders) {
    const clean = h.text.replace(/^#+\s*/, "").trim();
    // Solo las cabeceras NUMERADAS (N.N.) van obligatoriamente al índice: las
    // auxiliares sin numeración («Instalación», «Contexto», las del Reto en el
    // esquema antiguo) no se exigen, o la salida se llenaría de falsos positivos.
    if (!/^\d+(?:\.\d+)*\./.test(clean)) continue;
    // Las secciones de Resumen tampoco van al índice: exigirlas chocaría con la
    // regla «TOC sin Resumen» (una entrada no puede llevar la palabra "Resumen").
    if (/\bResumen\b/i.test(clean) && !/Tabla resumen/i.test(clean)) continue;
    if (!tocTexts.includes(normalizeTocText(clean))) {
      err(`TOC: '${clean}' (línea ${h.line}) NO aparece en el TOC`);
    }
  }

  // TOC sin Resumen (solo "Resumen" como palabra completa, no "Tabla resumen")
  // Para ficheros *-resumen.md, permitir "Resumen" en la primera línea (es el título del documento)
  // Para otros ficheros, verificar todas las líneas
  const isResumenFile = /resumen\.md$/i.test(filePath);
  const tocLinesToCheck = isResumenFile ? tocLines.slice(1) : tocLines;
  const tocResumen = tocLinesToCheck.find(t => /\bResumen\b/i.test(t) && !/Tabla resumen/i.test(t));
  if (tocResumen) {
    err("TOC: 'Resumen' aparece en el TOC (debe eliminarse)");
  }

  // Sangría TOC
  for (const t of tocLines) {
    const indent = t.match(/^(\s*)/)[1].length;
    if (indent > 0 && indent % 2 !== 0) {
      warn(`TOC: Sangría inconsistente '${t.slice(0, 20)}...' (línea ${tocLines.indexOf(t) + 1})`);
    }
  }

  // ── 2. Separadores --- ──────────────────────────────────────────────────────
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === "---") {
      // Buscar siguiente línea no vacía
      let nextNonEmpty = -1;
      for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
        if (lines[j].trim() !== "") {
          nextNonEmpty = j;
          break;
        }
      }
      if (nextNonEmpty !== -1) {
        const next = lines[nextNonEmpty].trim();
        if (next.match(/^#{2,3}\s/)) {
          err(`Separador: --- antes de heading '${next}' (línea ${nextNonEmpty + 1})`);
        }
      }

      // Verificar que no esté entre TOC y #
      if (tocLastIdx >= 0 && i <= tocLastIdx + 5) {
        // Puede estar después del TOC pero antes del #
        let hasTitleBefore = false;
        for (let j = 0; j < i; j++) {
          if (lines[j].match(/^#\s+\d+/)) {
            hasTitleBefore = true;
            break;
          }
        }
        if (!hasTitleBefore) {
          err(`Separador: --- entre TOC y # Title (línea ${i + 1})`);
        }
      }
    }
  }

  // ── 3. # Title ──────────────────────────────────────────────────────────────
  const titleIdx = lines.findIndex(l => /^#\s+(?:\d+|Práctica\b|Cuestionario\b)/.test(l));
  if (titleIdx === -1) {
    err("Encabezado: No se encontró '# N. Título'");
  } else if (tocLastIdx >= 0) {
    // Hay TOC — verificar líneas vacías
    const blankLines = titleIdx - tocLastIdx - 1;
    if (blankLines < 2 || blankLines > 3) {
      err(`Encabezado: Hay ${blankLines} líneas vacías entre TOC y # Title (deben ser 2-3)`);
    }

    // NUNCA --- entre TOC y #
    const hasSepBetweenTocAndTitle = lines.slice(tocLastIdx + 1, titleIdx).some(l => l.trim() === "---");
    if (hasSepBetweenTocAndTitle) {
      err("Encabezado: --- entre TOC y # Title");
    }
  } else {
    // No hay TOC — el título debería estar al inicio
    if (titleIdx > 3) {
      err(`Encabezado: '# Title' en línea ${titleIdx + 1} sin TOC previo`);
    }
  }

  // ── 4. Punto de partida ─────────────────────────────────────────────────────
  const ppLine = content.indexOf("Punto de partida");
  if (ppLine === -1) {
    err("Contenido: Falta 'Punto de partida'");
  } else {
    // Verificar que esté en formato blockquote
    const ppLineIndex = content.slice(0, ppLine).split("\n").length - 1;
    if (!lines[ppLineIndex]?.startsWith(">")) {
      err("Punto de partida: No está en formato blockquote (> ...)");
    }
  }

  // ── 5. Objetivos de aprendizaje ────────────────────────────────────────────
  const objMatch = content.indexOf("Objetivos de aprendizaje");
  if (objMatch === -1) {
    warn("Contenido: Falta 'Objetivos de aprendizaje'");
  } else {
    const objLineIndex = content.slice(0, objMatch).split("\n").length - 1;
    if (lines[objLineIndex]?.startsWith("##")) {
      err("Objetivos: Debe ser '**Objetivos de aprendizaje:**' (negrita, sin ##)");
    }
  }

  // ── 6. Resumen ──────────────────────────────────────────────────────────────
  const hasResumen = content.includes("Resumen del punto");
  const hasBadResumen = /^##\s+\d+[\.\d]*\s+Resumen/m.test(content);

  if (hasBadResumen && !hasResumen) {
    err("Resumen: Usa '## X. Resumen' en vez de '**Resumen del punto:**'");
  }

  // ¿Qué viene después?
  if (hasResumen && !content.includes("viene después")) {
    err("Resumen: Falta '**¿Qué viene después?**'");
  }

  // ── 7. Colores Mermaid ─────────────────────────────────────────────────────
  const mermaidBlocks = [];
  let inMermaid = false;
  let mermaidStart = -1;
  let mermaidType = ""; // graph, sequenceDiagram, etc.
  // Ids de subgraph del bloque actual; cada línea guarda una referencia al mismo
  // array, así que al validar ve TODOS los ids del bloque (la caja se declara
  // siempre antes de sus style).
  let mermaidIds = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === "```mermaid") {
      inMermaid = true;
      mermaidStart = i;
      mermaidType = "";
      mermaidIds = [];
    } else if (lines[i].trim() === "```" && inMermaid) {
      inMermaid = false;
    } else if (inMermaid) {
      // Detectar tipo de diagrama
      if (!mermaidType && /^(graph|flowchart|sequenceDiagram|classDiagram|erDiagram|stateDiagram|gantt|pie|gitgraph)/.test(lines[i].trim())) {
        mermaidType = lines[i].trim().split(/\s+/)[0];
      }
      // Ids de subgraph (cajas contenedoras) del bloque
      const sm = lines[i].match(/^\s*subgraph\s+([A-Za-z0-9_]+)/);
      if (sm) mermaidIds.push(sm[1]);
      mermaidBlocks.push({ line: i + 1, text: lines[i], type: mermaidType, subgrafIds: mermaidIds });
    }
  }

  for (const m of mermaidBlocks) {
    // Subgraf con estilo (el relleno compite con sus nodos)
    for (const id of m.subgrafIds) {
      if (new RegExp(`^\\s*style\\s+${id}\\b`).test(m.text)) {
        err(`Mermaid: el subgraf '${id}' no debe llevar 'style' (línea ${m.line}); la caja queda transparente y el color va en los nodos`);
      }
    }

    // Colores prohibidos
    for (const color of FORBIDDEN_COLORS) {
      if (m.text.toLowerCase().includes(color.toLowerCase())) {
        err(`Mermaid: Color prohibido '${color}' (línea ${m.line})`);
      }
    }

    // sequenceDiagram no soporta style
    if (m.type === "sequenceDiagram" && m.text.includes("style")) {
      err(`Mermaid: sequenceDiagram no soporta 'style' (línea ${m.line})`);
    }

    // %% solo como comentario
    if (m.text.includes("%%") && !m.text.trim().startsWith("%%")) {
      err(`Mermaid: %% usado incorrectamente (línea ${m.line})`);
    }
  }

  // ── 8. Ejemplo real ────────────────────────────────────────────────────────
  if (!content.includes("Ejemplo real")) {
    warn("Contenido: No hay 'Ejemplo real'");
  }

  // ── 9. Buenas Prácticas ────────────────────────────────────────────────────
  if (!content.match(/Buenas [Pp]rácticas/)) {
    warn("Contenido: Falta sección 'Buenas Prácticas'");
  }

  // ── 10. Reto FunkoApp ──────────────────────────────────────────────────────
  if (content.includes("Reto")) {
    const retoMatch = content.match(/##\s+\d+[\.\d]*\s+Reto[\s\S]{0,500}/);
    if (retoMatch && !retoMatch[0].match(/[Ff]unko/)) {
      warn("Reto: No menciona FunkoApp/Funkos");
    }
  }

  // ── 11. Emojis en títulos ──────────────────────────────────────────────────
  const emojiRegex = /[\u2600-\u27BF]|[\u2702-\u27B0]|[\u2460-\u24FF]|[\u2190-\u21FF]|[\u2300-\u23FF]|[\u25A0-\u25FF]|[\u2600-\u26FF]/;
  for (const h of bodyHeaders) {
    if (emojiRegex.test(h.text)) {
      warn(`Emojis: Emoji en título '${h.text.trim()}' (línea ${h.line})`);
    }
  }

  // ── 12. Mayúsculas injustificadas en títulos (norma castellano) ────────────
  // Caja baja salvo primera palabra, nombres propios, tecnologías y siglas.
  let inFenceTc = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { inFenceTc = !inFenceTc; continue; }
    if (inFenceTc) continue;
    const m = lines[i].match(/^#{1,6}\s+(.*)$/);
    if (!m) continue;
    const offenders = unjustifiedCaps(m[1]);
    if (offenders.length >= 1) {
      warn(`Títulos: Mayúsculas injustificadas '${offenders.join("', '")}' en '${m[1].trim()}' (línea ${i + 1})`);
    }
  }

  // ── 13. Secciones sin explicación (solo ficheros con estructura de tema) ────
  // Regla documentada en AGENTS.md: ninguna sección (##, ### o ####, numerado o
  // no) empieza directamente con código. Después del encabezado SIEMPRE va un
  // párrafo que explique qué se muestra y por qué. Cuenta cualquier bloque
  // cercado (csharp, json, bash...); un diagrama Mermaid sí vale como
  // explicación visual. Regla 12 de "Reglas obligatorias".
  const isTopicFile = /[/\\]UD\d{2}[/\\]\d{2}-.+\.md$/.test(filePath);
  if (isTopicFile) {
    let inFenceEx = false;
    for (let i = 0; i < lines.length; i++) {
      if (/^\s*```/.test(lines[i])) { inFenceEx = !inFenceEx; continue; }
      if (inFenceEx) continue;
      if (!/^#{2,4}\s+/.test(lines[i])) continue;
      const title = lines[i].replace(/^#+\s*/, "").trim();
      // Primera línea no vacía después del encabezado decide
      for (let j = i + 1; j < lines.length; j++) {
        const t = lines[j].trim();
        if (t === "") continue;
        if (t.startsWith("#")) break; // Otro encabezado: sección vacía (otra regla)
        if (/^```/.test(t) && !t.includes("mermaid")) {
          err(`Sección sin explicación: '${title}' (línea ${i + 1}) empieza directamente con código`);
        }
        break; // Cualquier otra cosa (prosa, tabla, lista, blockquote) vale
      }
    }
  }

  return { errors, warnings };
}

// ── Main ───────────────────────────────────────────────────────────────────────
async function main() {
  const root = resolve(".");
  let files = [];

  if (flags.file) {
    files = [join(root, flags.file)];
  } else {
    const dirs = flags.dir ? [join(root, flags.dir)] : [join(root, "UD00"), join(root, "UD01"), join(root, "UD02"), join(root, "UD03")];
    for (const dir of dirs) {
      try {
        const s = await stat(dir);
        if (s.isDirectory()) {
          files.push(...(await getFilePaths(dir)));
          // README de la unidad (reglas propias del módulo)
          try {
            await stat(join(dir, "README.md"));
            files.push(join(dir, "README.md"));
          } catch { /* sin README */ }
        }
      } catch { /* skip */ }
    }
  }

  if (files.length === 0) {
    console.log("No se encontraron archivos .md para validar.");
    process.exit(0);
  }

  console.log(`\n🔍 Validando ${files.length} documentos...\n`);

  let totalErrors = 0;
  let totalWarnings = 0;
  const failed = [];
  const warned = [];
  const passed = [];

  for (const file of files) {
    const content = await readFile(file, "utf-8");
    const name = basename(file);
    const { errors, warnings } = validate(file, content);

    if (errors.length > 0) {
      console.log(`\x1b[31m❌ FAIL\x1b[0m ${name}`);
      for (const e of errors) console.log(`  \x1b[31m[ERROR]\x1b[0m ${e}`);
      totalErrors += errors.length;
      failed.push(name);
    }

    if (warnings.length > 0) {
      console.log(`\x1b[33m⚠️  WARN\x1b[0m ${name}`);
      for (const w of warnings) console.log(`  \x1b[33m[WARN]\x1b[0m ${w}`);
      totalWarnings += warnings.length;
      warned.push(name);
    }

    if (errors.length === 0 && warnings.length === 0) {
      console.log(`\x1b[32m✅ OK\x1b[0m   ${name}`);
      passed.push(name);
    }
  }

  console.log(`\n${"─".repeat(60)}`);
  console.log(`\x1b[36m📊 Resultado:\x1b[0m`);
  console.log(`  \x1b[32m✅ Pasaron: ${passed.length}\x1b[0m`);
  if (warned.length > 0) console.log(`  \x1b[33m⚠️  Con warnings: ${warned.length}\x1b[0m`);
  if (failed.length > 0) console.log(`  \x1b[31m❌ Con errores: ${failed.length}\x1b[0m`);
  console.log(`  \x1b[31m   Errores: ${totalErrors}\x1b[0m`);
  console.log(`  \x1b[33m   Warnings: ${totalWarnings}\x1b[0m`);

  process.exit(totalErrors > 0 ? 1 : 0);
}

main().catch(err => {
  console.error("Error:", err.message);
  process.exit(1);
});
