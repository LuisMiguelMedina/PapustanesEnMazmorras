---
name: n8n-propose
description: Propone cambios y workflows para n8n usando Spec-Driven Development de OpenSpec (proposal.md, specs/, design.md, tasks.md) priorizando la documentación oficial de n8n (area "n8n") en nous-brain. Úsala cuando el usuario pida proponer, diseñar o especificar un workflow, nodo, credencial o automatización en n8n.
---

# n8n + OpenSpec Propose (`nous-brain`)

Genera una propuesta OpenSpec completa en `openspec/changes/<change-name>/` para **n8n**, respaldada prioritariamente por la documentación oficial indexada en `nous-brain` (`area: "n8n"`).

## 1. Preparación de OpenSpec
1. **Verifica el entorno OpenSpec** en el workspace:
   - Si no existe `openspec/`, indica o ejecuta `openspec init` (CLI `@fission-ai/openspec`: `irm https://openspec.dev/cli/install.ps1 | iex` o `npm install -g @fission-ai/openspec@latest`).
2. **Define `<change-name>`** en `kebab-case` claro (ej. `mitica-ci-pipeline`, `sync-orders-webhook`).

## 2. Investigación obligatoria en `nous-brain` (`area: "n8n"`)
Antes de escribir el diseño o las especificaciones:
1. Usa `brain_search` con `area: "n8n"` como **fuente principal** para consultar:
   - Triggers, nodos integrados, nodos `Code`, `HTTP Request`, `Execute Command`, `IF` y sub-workflows disponibles en la versión objetivo de n8n.
   - Sintaxis y límites reales de **expresiones** (`={{ ... }}`, `$json`, `$('Nombre del Nodo').item.json`, `$env`), **credenciales** (`Header Auth`, OAuth2, credenciales personalizadas) y **manejo de errores** (Error Trigger, `retryOnFail`, `onError`).
   - Variables de entorno y seguridad de la instancia (`N8N_BLOCK_ENV_ACCESS_IN_NODE`, `NODES_EXCLUDE`, webhooks, task runners, sandbox).
2. Usa `brain_get_doc` (`area: "n8n"`) sobre los resultados más relevantes para leer la documentación completa antes de asumir comportamientos.
3. Si el workflow ejecuta lógica personalizada en JavaScript/Python o interactúa con Odoo/BD, complementa con `area: "NodeJS26"`, `area: "Python314"`, `area: "odoo19"` o `area: "db"` según corresponda.

> **Regla estricta:** Nunca inventes tipos de nodos, `typeVersion`, parámetros, variables de entorno ni capacidades de expresiones de n8n que no hayas verificado en `nous-brain` (`area: "n8n"`).

## 3. Artefactos a generar en `openspec/changes/<change-name>/`

### 3.1 `proposal.md`
- **Why / Problem:** Problema de negocio o automatización y objetivo del cambio.
- **Target:** Versión de n8n, entorno (`Self-hosted Windows/Linux`, `Docker`, `n8n Cloud`), instancia/URL y workflows o credenciales afectados.
- **Scope (In / Out):** Qué entra y qué queda explícitamente fuera.
- **Risks & Dependencies:** Dependencias externas (APIs, SSH, Docker, MCP, tokens), riesgos de concurrencia y manejo de secretos.

### 3.2 `specs/<capability>/spec.md` (estándar **ISO/IEC/IEEE 29148**)
Organiza los requisitos en delta specs estándar de OpenSpec:
- `## ADDED Requirements`
- `## MODIFIED Requirements`
- `## REMOVED Requirements`

Cada requisito debe cumplir **ISO/IEC/IEEE 29148** (`REQ-001`, trazable, sin ambigüedad, verificable con `DEBE`/`SHALL`) e incluir escenarios `#### Scenario: <nombre>` (`WHEN ... THEN ...`) cubriendo happy path, entradas inválidas/largas, fallos de nodos externos y reintentos, para validarlos luego en `n8n-qa`.

### 3.3 `design.md` y registro **MADR**
- Arquitectura del flujo alineada con la documentación consultada en `area: "n8n"` (cita los `rel_path` consultados).
- Diagrama o secuencia de nodos (Trigger → Normalización/Code → HTTP/CLI/Sub-workflow → Validación/IF → Persistencia/Respuesta).
- Contratos de entrada/salida entre nodos (explicitando qué campos vienen de `$json` vs `$('Nodo').item.json`).
- Estrategia de credenciales y secretos (usar credenciales de n8n en lugar de exponer tokens en headers/logs), más variables de instancia requeridas.
- **Decisiones arquitectónicas en formato MADR** (`Status`, `Context and Problem Statement`, `Decision Drivers`, `Considered Options` y `Decision Outcome` con consecuencias, en `design.md` o `decisions/0001-<titulo>.md`).
- **Facilidad de Rollback vía API (obligatoria):** todo diseño debe incluir un endpoint/webhook o llamada API autenticada e idempotente que permita revertir estados o registros generados por el flujo, con su escenario verificable en `specs/`.

### 3.4 `tasks.md`
Checklist ordenado y accionable (`- [ ] ...`) agrupado por fase (configuración de instancia/credenciales, construcción de nodos `Code`/flujo, importación/despliegue, pruebas end-to-end y verificación `n8n-qa`) para que `n8n-apply` lo ejecute paso a paso.

## 4. Cierre de la propuesta
- Resume los archivos creados en `openspec/changes/<change-name>/`.
- Lista los `rel_path` de `n8n` consultados y cualquier pregunta abierta (solo de negocio o accesos faltantes) antes de pasar a `n8n-apply`.
