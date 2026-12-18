---
name: web-apply
description: Implementa paso a paso un cambio OpenSpec (openspec/changes/<change-name>/tasks.md) para proyectos web modernos autodetectando el stack (Angular 22, React 19, TypeScript, Node.js, Python, PostgreSQL) y consultando nous-brain (stack + webperf-2026 + websec-owasp + engineering-standards). Incluye diseño web moderno, optimización CWV, criterios ISO/IEC 25010:2023 y commit & push con Conventional Commits.
---

# Web Development + OpenSpec Apply (`nous-brain`)

Ejecuta `openspec/changes/<change-name>/tasks.md` tarea por tarea aplicando prácticas modernas de diseño web, rendimiento y seguridad respaldadas por `nous-brain`.

## 1. Lectura de OpenSpec y detección del stack
1. Lee completos `proposal.md`, `specs/`, `design.md` y `tasks.md` en `openspec/changes/<change-name>/`.
2. Ubica el stack real del código (`package.json`, `angular.json`, `tsconfig.json`, `pyproject.toml`, etc.) y respeta las reglas locales del proyecto.

## 2. Consulta obligatoria en `nous-brain` antes de editar código
- **Stack detectado:** consulta `Angular22` / `React19`, `Typescript7`, `NodeJS26` / `Python314` y `PostgresSQL19` según los archivos que vayas a tocar.
- **Diseño web moderno y rendimiento (`area: "webperf-2026"`):**
  - *Layout y CSS moderno:* diseño *mobile-first* responsive, Grid/Flexbox/container queries, dimensiones explícitas (`width`/`height` o `aspect-ratio`) para cero CLS, animaciones solo con `transform`/`opacity`.
  - *Carga y ejecución:* recurso LCP con `fetchpriority="high"` y sin `loading="lazy"`, imágenes en `<picture>` (AVIF + WebP), división de *long tasks* (`> 50 ms`) / *lazy chunks* / Web Workers para mantener `INP <= 200 ms`, elegibilidad de `bfcache` y `font-display: optional` / `size-adjust`.
  - *Accesibilidad (`WCAG 2.2 AA`):* HTML semántico, teclado completo, foco visible sin quedar oculto por headers fijos (`2.4.11`) y áreas táctiles `>= 24x24` CSS px (`2.5.8`).
- **Seguridad web (`area: "websec-owasp"`):** sanitización en sinks DOM (`trusted-types`), validación en backend, cero secretos hardcodeados, cabeceras seguras y consultas parametrizadas.

## 3. Ejecución controlada de `tasks.md`
1. Implementa las tareas en orden sin salirte de `specs/`.
2. Marca `[x]` en `tasks.md` al completar cada tarea verificable.
3. Ejecuta linters, typecheck (`tsc --noEmit`), build de producción y tests unitarios locales conforme avances.

## 4. Criterios de aceptación para terminar (`ISO/IEC 25010:2023`)
Consulta `brain_search(area="engineering-standards", query="ISO 25010 Conventional Commits")` y verifica antes de hacer `commit & push`:
- **Adecuación funcional** (100% de `specs/`), **Eficiencia de rendimiento** (presupuestos CWV/TTFB, sin queries N+1 ni bloqueos de hilo principal), **Compatibilidad** (navegadores/APIs), **Capacidad de interacción** (responsive móvil/escritorio + WCAG 2.2 AA), **Fiabilidad** (manejo de errores/estados vacíos/offline), **Seguridad** (ASVS L2), **Mantenibilidad** (lint/typecheck/tests en verde), **Flexibilidad** (config en `.env`) y **Seguridad operacional (*Safety*)** (rollback API funcional).

## 5. Commit & Push obligatorio (`conventionalcommits.org`)
1. Usa formato **Conventional Commits v1.0.0** (`<type>[scope]: <descripción>`, ej. `feat(web): add responsive dashboard with avif preload`).
2. Verifica `git status`, prepara únicamente los archivos del cambio (nunca `.env` ni secretos), haz `git commit` y `git push origin <rama>`.

## 6. Entrega
Resume archivos modificados, **hash del commit**, mensaje Conventional Commit, rama del `push` y consultas clave de `nous-brain`. Indica que queda listo para `web-qa`.
