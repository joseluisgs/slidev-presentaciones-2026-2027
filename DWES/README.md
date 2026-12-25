# Desarrollo Web en Entorno Servidor · 2DAW

Módulo de **Desarrollo Web en Entorno Servidor** del ciclo de Desarrollo de
Aplicaciones Web (DAW), curso **2026-2027**, IES Luis Vives.

## Unidades

| UD | Título | Deck |
|---|---|---|
| **UD01 · Parte 1** | Introducción al desarrollo de software en servidor | [DWES/UD01-1.md](UD01-1.md) |
| **UD01 · Parte 2** | C# y .NET avanzado: del código al servicio de producción | [DWES/UD01-2.md](UD01-2.md) |
| **UD02** | Desarrollo de servicios web en .NET | [DWES/UD02.md](UD02.md) |
| **UD03** | Desarrollo de páginas web dinámicas en .NET | [DWES/UD03.md](UD03.md) |
| **UD04** | Aplicaciones web híbridas y componentes de servidor en .NET | [DWES/UD04.md](UD04.md) |
| **UD05 · Parte 1** | Desarrollo de servicios web en JVM: Programación en Java | [DWES/UD05-1.md](UD05-1.md) |
| **UD05 · Parte 2** | Servicios web con Spring Boot | [DWES/UD05-2.md](UD05-2.md) |

La UD01 se divide en dos partes (es como hacer dos unidades): la **parte 1**
cubre los fundamentos web (cliente/servidor, HTTP, APIs, despliegue y
seguridad) a partir de los apuntes `01`–`10`; la **parte 2** cubre la
programación del servidor con los apuntes `11`–`25`.

La UD05 también se divide en dos partes: la **parte 1** cubre las bases de
Java frente a C# (apuntes `00`–`12`); la **parte 2**, los servicios web con
Spring Boot (apuntes `13`–`35`).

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

npm run dev:DWES-UD02            # desarrollo en local
npm run build:DWES-UD02          # build de producción
npm run export:DWES-UD02         # PDF tema claro
npm run export:DWES-UD02:dark    # PDF tema oscuro
npm run check:DWES-UD02          # auditoría visual

npm run dev:DWES-UD03            # desarrollo en local
npm run build:DWES-UD03          # build de producción
npm run export:DWES-UD03         # PDF tema claro
npm run export:DWES-UD03:dark    # PDF tema oscuro
npm run check:DWES-UD03          # auditoría visual

npm run dev:DWES-UD04            # desarrollo en local
npm run build:DWES-UD04          # build de producción
npm run export:DWES-UD04         # PDF tema claro
npm run export:DWES-UD04:dark    # PDF tema oscuro
npm run check:DWES-UD04          # auditoría visual

npm run dev:DWES-UD05-1          # desarrollo en local
npm run build:DWES-UD05-1        # build de producción
npm run export:DWES-UD05-1       # PDF tema claro
npm run export:DWES-UD05-1:dark  # PDF tema oscuro
npm run check:DWES-UD05-1        # auditoría visual

npm run dev:DWES-UD05-2          # desarrollo en local
npm run build:DWES-UD05-2        # build de producción
npm run export:DWES-UD05-2       # PDF tema claro
npm run export:DWES-UD05-2:dark  # PDF tema oscuro
npm run check:DWES-UD05-2        # auditoría visual
```

Los PDF de este módulo salen en `presentaciones/DWES/`.

Las imágenes de este módulo van en `public/DWES/<NUD>/` (las comunes a todo el
ciclo en `public/media/global/`).
