---
name: web-qa
description: Audita una implementación web OpenSpec verificando el stack real contra nous-brain, estándares webperf-2026 (CWV, LoAF, HTTP/3, zstd/br, WCAG 2.2 AA), websec-owasp (ASVS 5.0.0, CSP/trusted-types) y engineering-standards (testing multicapa). Ejecuta pruebas unitarias/build, pruebas de API, verificación de rendimiento/accesibilidad y pruebas E2E en navegador (escritorio + móvil) en loop autónomo hasta 100% PASS.
---

# Web Development + OpenSpec QA (`nous-brain`)

Verifica que la implementación de `openspec/changes/<change-name>/` cumpla al 100% con `specs/`, los estándares modernos de diseño web, rendimiento (`webperf-2026`), seguridad (`websec-owasp`) y calidad (`engineering-standards`).

## 1. Detección de stack y referencias (`nous-brain`)
1. Lee `proposal.md`, `specs/`, `design.md` y `tasks.md`, y revisa el `git diff` del cambio.
2. Detecta el stack real (`Angular22`/`React19`/`Typescript7`/`NodeJS26`/`Python314`/`PostgresSQL19`) y contrasta contratos e imports contra `nous-brain`.
3. Consulta en `nous-brain`:
   - `area: "webperf-2026"` para validar CWV (`LCP <= 2.5 s`, `INP <= 200 ms`, `CLS <= 0.1`, `TTFB <= 800 ms`), compresión/headers, imágenes AVIF/WebP y **WCAG 2.2 AA**.
   - `area: "websec-owasp"` para validar controles OWASP ASVS 5.0.0 L2, CSP/`trusted-types`, cookies y autorización.
   - `area: "engineering-standards"` (`estandar_testing_qa.md`) para aplicar testing multicapa.

## 2. Pruebas obligatorias por capas (sin sustitución)
1. **Capa 0 — Estática, Build y Unitarias:**
   - Ejecuta linter, typecheck (`tsc --noEmit`), build de producción (verificando tamaño de bundle) y tests unitarios del repo.
2. **Capa 1 — Pruebas de API / Backend (`.env` / Staging):**
   - Valida endpoints REST/GraphQL/RPC, códigos HTTP, validaciones, autenticación/permisos, manejo de errores sin stack traces y el **rollback vía API** definido en `design.md`.
3. **Capa 2 — Persistencia / BD / SSH (si aplica):**
   - Si existe BD (PostgreSQL/etc.) o entorno SSH en `.env` (tolerando hasta **3 reintentos** ante builds de staging), verifica transacciones reales, índices/queries sin N+1 y cero registros huérfanos tras errores forzados.
4. **Capa 3 — E2E en Navegador, Rendimiento y Diseño Moderno (obligatoria si hay frontend/UI):**
   - Prueba en navegador **tanto en escritorio como en viewport móvil** cubriendo *happy path*, casos borde, estados vacíos/error y persistencia al recargar.
   - Verifica consola JS sin errores ni peticiones fallidas (`4xx`/`5xx` inesperados).
   - Audita rendimiento y diseño moderno: imagen LCP sin `loading="lazy"` y con `fetchpriority="high"`, dimensiones explícitas sin CLS, *long tasks* controladas, contraste/foco visible y áreas táctiles `>= 24x24` px (**WCAG 2.2 AA**).

## 3. Loop autónomo hasta 100% PASS
- **Prohibido detenerse a pedir confirmación (`"¿quieres que lo haga?"`) o emitir veredicto parcial mientras existan casos pendientes en el entorno activo.**
- Si algo falla, corrige el código/vista consultando `nous-brain` y vuelve a ejecutar el ciclo completo hasta cerrar **100% en `PASS`**.
- **Veredictos:** `Aprobado para Archive (openspec archive)` | `No aprobado: cobertura pendiente` | `Bloqueado` (exclusivamente por impedimento externo irresoluble como falta de `.env`, SSH caído tras 3 intentos o entorno caído).
