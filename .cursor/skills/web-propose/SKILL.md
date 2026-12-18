---
name: web-propose
description: Propone cambios para desarrollo web moderno usando OpenSpec (proposal.md, specs/, design.md, tasks.md) con autodetetección del stack del repositorio y consulta automática en nous-brain (Angular22, React19, Typescript7, NodeJS26, Python314, PostgresSQL19, webperf-2026, websec-owasp y engineering-standards). Úsala cuando el usuario pida proponer, diseñar o especificar una app web, frontend, API o sitio moderno con enfoque en rendimiento y estándares 2026.
---

# Web Development + OpenSpec Propose (`nous-brain`)

Genera una propuesta OpenSpec completa en `openspec/changes/<change-name>/` para aplicaciones o sitios web modernos, detectando primero el stack real del proyecto y consultando las áreas exactas en `nous-brain`.

## 1. Detección automática del stack y preparación OpenSpec
1. **Inspecciona la raíz del repositorio** (`package.json`, `angular.json`, `next.config.*`, `vite.config.*`, `tsconfig.json`, `pyproject.toml`, `docker-compose.yml`) para identificar:
   - **Frontend:** Angular 22 (`area: "Angular22"`), React 19 (`area: "React19"`), TypeScript (`area: "Typescript7"`), o HTML/CSS/JS nativo.
   - **Backend / BD:** Node.js (`area: "NodeJS26"`), Python (`area: "Python314"`), PostgreSQL (`area: "PostgresSQL19"`).
2. **Verifica/inicializa `openspec/`** y define `<change-name>` en `kebab-case`.

## 2. Investigación obligatoria en `nous-brain`
Antes de diseñar o especificar:
1. **Stack detectado:** consulta `brain_search` / `brain_get_doc` en las áreas correspondientes (`Angular22` / `React19`, `Typescript7`, `NodeJS26` / `Python314`, `PostgresSQL19`) para usar APIs, hooks, signals, SSR, routing y patrones vigentes.
2. **Rendimiento y diseño web moderno (`area: "webperf-2026"`):**
   - Presupuestos CWV p75: `LCP <= 2.5 s`, `INP <= 200 ms`, `CLS <= 0.1`, `TTFB <= 800 ms` (edge `< 200 ms`).
   - Estrategia de renderizado (SSG/SSR/streaming/ISR, hidratación parcial, `bfcache`, *Speculation Rules* con degradación elegante), medios (`<picture>` AVIF/WebP, `fetchpriority="high"` sin `lazy` en hero, `width`/`height` o `aspect-ratio`), tipografías (`font-display: optional`, `size-adjust`), protocolos (`HTTP/3`, `br`/`zstd`/`dcb`, `103 Early Hints`) y **WCAG 2.2 AA** (objetivos táctiles `>= 24x24` CSS px, foco visible, diseño *mobile-first* responsive).
3. **Seguridad web (`area: "websec-owasp"`):**
   - OWASP ASVS 5.0.0 Nivel 2, CSP estricta + `trusted-types`, SRI, cookies `Secure; HttpOnly; SameSite=Strict`, validación de entradas y protección contra XSS/SSRF/IDOR.
4. **Estándares de ingeniería (`area: "engineering-standards"`):**
   - Consulta `ISO 29148 MADR` para formato de requisitos y decisiones arquitectónicas.

## 3. Artefactos a generar en `openspec/changes/<change-name>/`
- **`proposal.md`:** problema de negocio, stack detectado, alcance (In/Out), presupuestos CWV/accesibilidad y riesgos.
- **`specs/<capability>/spec.md` (`ISO/IEC/IEEE 29148`):** delta specs (`ADDED`/`MODIFIED`/`REMOVED`) con IDs `REQ-xxx`, sin ambigüedad, verificables (`DEBE`/`SHALL`) y escenarios `#### Scenario:` (`WHEN ... THEN ...`), incluyendo escenarios de rendimiento, responsive móvil/escritorio y seguridad.
- **`design.md` + registro `MADR`:** arquitectura de componentes/APIs, modelo de datos, estrategia de renderizado/caché, controles de seguridad, **decisiones en formato MADR** (`Status`, `Context`, `Decision Drivers`, `Considered Options`, `Decision Outcome`) y **facilidad obligatoria de rollback vía API** autenticada e idempotente.
- **`tasks.md`:** checklist ordenado (`- [ ] ...`) para `web-apply`.
