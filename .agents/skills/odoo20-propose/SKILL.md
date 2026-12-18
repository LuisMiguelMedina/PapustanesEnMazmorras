---
name: odoo20-propose
description: Propone cambios para Odoo 20 usando Spec-Driven Development de OpenSpec (proposal.md, specs/, design.md, tasks.md) combinado con la documentación oficial de Odoo 20 (area "odoo20") en nous-brain. Úsala cuando el usuario pida proponer, diseñar o especificar un cambio o módulo en Odoo 20.
---

# Odoo 20 + OpenSpec Propose (`nous-brain`)

Genera una propuesta OpenSpec completa en `openspec/changes/<change-name>/` para **Odoo 20.0**, respaldada por la documentación oficial indexada en `nous-brain` (`area: "odoo20"`).

## 1. Preparación de OpenSpec
1. **Verifica el entorno OpenSpec** en el workspace:
   - Si no existe `openspec/`, indica o ejecuta `openspec init` (CLI `@fission-ai/openspec`: `irm https://openspec.dev/cli/install.ps1 | iex` o `npm install -g @fission-ai/openspec@latest`).
2. **Define `<change-name>`** en `kebab-case` claro (ej. `pos-loyalty-tiers`, `sale-approval-workflow`).

## 2. Investigación obligatoria en `nous-brain` (`area: "odoo20"`)
Antes de escribir el diseño o las especificaciones:
1. Usa `brain_search` con `area: "odoo20"` para consultar:
   - Capacidades estándar de Odoo 20 (¿ya existe en core o se extiende?).
   - Arquitectura funcional y técnica del módulo objetivo (modelos, vistas, seguridad, acciones, reportes, OWL/POS, Odoo Online vs Odoo.sh/On-Premise).
   - Reglas de negocio, permisos y limitaciones oficiales de Odoo 20.
2. Usa `brain_get_doc` (`area: "odoo20"`) sobre los resultados más relevantes para leer el contenido completo antes de asumir comportamientos.
3. Si el cambio involucra base de datos externa o reglas internas del usuario, consulta también `area: "db"` si aplica.
4. **Estándares de ingeniería (`area: "engineering-standards"`):** consulta `brain_search(area="engineering-standards", query="ISO 29148 MADR")` antes de redactar `specs/` y `design.md`.

> **Regla estricta:** Nunca inventes módulos, modelos, opciones de configuración ni capacidades de Odoo 20 que no hayas verificado en `nous-brain`.

## 3. Artefactos a generar en `openspec/changes/<change-name>/`

### 3.1 `proposal.md`
- **Why / Problem:** Problema de negocio y objetivo del cambio.
- **Target:** `Odoo 20.0`, tipo de entorno (`Odoo Online`, `Odoo.sh` o `On-Premise`) y módulos afectados.
- **Scope (In / Out):** Qué entra y qué queda explícitamente fuera.
- **Risks & Dependencies:** Dependencias de módulos estándar/custom y riesgos funcionales.

### 3.2 `specs/<capability>/spec.md` (estándar **ISO/IEC/IEEE 29148**)
Organiza los requisitos en delta specs estándar de OpenSpec:
- `## ADDED Requirements`
- `## MODIFIED Requirements`
- `## REMOVED Requirements`

Cada requisito debe cumplir **ISO/IEC/IEEE 29148**:
- **Identificador único y trazabilidad:** `REQ-001`, `REQ-002`, etc., enlazado al objetivo de `proposal.md`.
- **Atributos obligatorios:** necesario, libre de ambigüedad (sin términos vagos como *"rápido"*, *"fácil"*, *"etc."*), completo, consistente, factible y **verificable** con verbo normativo (`DEBE` / `SHALL`).
- **Escenarios verificables:** formato `#### Scenario: <nombre>` (`WHEN ... THEN ...`) que luego se validarán en `odoo20-qa`.

### 3.3 `design.md` y registro **MADR**
- Arquitectura técnica alineada con la documentación consultada en `area: "odoo20"` (cita los `rel_path` consultados).
- Modelos a crear/heredar (`_name` / `_inherit`), campos principales, lógica ORM, vistas (`<xpath>`), seguridad (`ir.model.access.csv`, record rules, multi-compañía) y componentes OWL si aplica.
- **Decisiones arquitectónicas en formato MADR** (`Markdown Architectural Decision Records`, dentro de `design.md` o en `decisions/0001-<titulo>.md`):
  - `Status` (`proposed` / `accepted` / `deprecated` / `superseded`)
  - `Context and Problem Statement`
  - `Decision Drivers`
  - `Considered Options` (mínimo 2 alternativas reales)
  - `Decision Outcome` (opción elegida, justificación y consecuencias positivas/negativas).
- **Facilidad de Rollback vía API (obligatoria):** todo diseño debe definir un mecanismo/endpoint/método de **rollback invocable por API** (JSON-2 / JSON-RPC / XML-RPC autenticado e idempotente) para revertir registros, estados o configuraciones aplicadas, con su escenario verificable en `specs/`.

### 3.4 `tasks.md`
Checklist ordenado y accionable (`- [ ] ...`) agrupado por fase (estructura/manifest, modelos/seguridad, vistas/OWL, tests automatizados, verificación QA) para que `odoo20-apply` lo ejecute paso a paso.

## 4. Cierre de la propuesta
- Resume los archivos creados en `openspec/changes/<change-name>/`.
- Lista los `rel_path` de `odoo20` consultados y cualquier pregunta abierta antes de pasar a `odoo20-apply`.
