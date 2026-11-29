# Desarrollo Web en Entorno Servidor · 2DAW

Módulo de **Desarrollo Web en Entorno Servidor** del ciclo de Desarrollo de
Aplicaciones Web (DAW), curso **2026-2027**, IES Luis Vives.

## Unidades

| UD | Título | Deck |
|---|---|---|
| **UD01 · Parte 1** | Introducción al desarrollo de software en servidor | [DWES/UD01-1.md](UD01-1.md) |
| **UD01 · Parte 2** | C# y .NET avanzado: del código al servicio de producción | [DWES/UD01-2.md](UD01-2.md) |

La UD01 se divide en dos partes (es como hacer dos unidades): la **parte 1**
cubre los fundamentos web (cliente/servidor, HTTP, APIs, despliegue y
seguridad) a partir de los apuntes `01`–`10`; la **parte 2** cubre la
programación del servidor con los apuntes `11`–`25`.

## Comandos

Una línea npm por presentación, desde la raíz del proyecto (nombre
`<MÓDULO>-<UD>`):

```bash
npm run dev:DWES-UD01-1          # desarrollo en local
npm run build:DWES-UD01-1        # build de producción
npm run export:DWES-UD01-1       # PDF tema claro
npm run export:DWES-UD01-1:dark  # PDF tema oscuro
npm run check:DWES-UD01-1        # auditoría visual

npm run dev:DWES-UD01-2          # desarrollo en local
npm run build:DWES-UD01-2        # build de producción
npm run export:DWES-UD01-2       # PDF tema claro
npm run export:DWES-UD01-2:dark  # PDF tema oscuro
npm run check:DWES-UD01-2        # auditoría visual
```

Los PDF de este módulo salen en `presentaciones/DWES/`.

Las imágenes de este módulo van en `public/DWES/<NUD>/` (las comunes a todo el
ciclo en `public/media/global/`).
