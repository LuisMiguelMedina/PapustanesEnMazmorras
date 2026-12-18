---
name: whatsapp-propose
description: Propone integraciones y cambios para WhatsApp Business Platform / Cloud API usando Spec-Driven Development de OpenSpec (proposal.md, specs/, design.md, tasks.md) priorizando la documentación oficial indexada en nous-brain (area "whatsapp2026"). Úsala cuando el usuario pida proponer, diseñar o especificar flujos, plantillas, webhooks, catálogos, flows o mensajería de WhatsApp Cloud API.
---

# WhatsApp Cloud API + OpenSpec Propose (`nous-brain`)

Genera una propuesta OpenSpec completa en `openspec/changes/<change-name>/` para **WhatsApp Business Platform / Cloud API**, respaldada prioritariamente por la documentación oficial indexada en `nous-brain` (`area: "whatsapp2026"`).

## 1. Preparación de OpenSpec
1. **Verifica el entorno OpenSpec** en el workspace:
   - Si no existe `openspec/`, indica o ejecuta `openspec init` (CLI `@fission-ai/openspec`: `irm https://openspec.dev/cli/install.ps1 | iex` o `npm install -g @fission-ai/openspec@latest`).
2. **Define `<change-name>`** en `kebab-case` claro (ej. `whatsapp-order-notifications`, `whatsapp-webhook-router`).

## 2. Investigación obligatoria en `nous-brain` (`area: "whatsapp2026"`)
Antes de escribir el diseño o las especificaciones:
1. Usa `brain_search` con `area: "whatsapp2026"` como **fuente principal** para consultar:
   - Endpoints oficiales de Graph API (`/messages`, `/media`, `/whatsapp_business_profile`, `/message_templates`, `/flows`, Phone Numbers).
   - Reglas de **ventanas de 24 horas** (customer service window), categorías de **plantillas** (`UTILITY`, `MARKETING`, `AUTHENTICATION`), límites de rate/tier y opt-in/block de usuarios.
   - Formato oficial de **webhooks** (`hub.mode`, `hub.verify_token`, firma `X-Hub-Signature-256`, estados `sent`/`delivered`/`read`/`failed`, payloads entrantes de texto, multimedia, botones, listas y Flows).
   - Manejo de **tokens de acceso** (System User tokens, permisos `whatsapp_business_messaging` / `whatsapp_business_management`).
2. Usa `brain_get_doc` (`area: "whatsapp2026"`) sobre los resultados más relevantes para leer los esquemas JSON, headers y códigos de error reales.
3. Si la integración vive en Python, Node.js, n8n u Odoo 19, complementa con `area: "Python314"`, `area: "NodeJS26"`, `area: "n8n"`, `area: "odoo19"` o `area: "db"`.

> **Regla estricta:** Nunca inventes campos de payload, categorías de plantillas, eventos de webhook ni versiones de Graph API que no hayas verificado en `nous-brain` (`area: "whatsapp2026"`).

## 3. Artefactos a generar en `openspec/changes/<change-name>/`

### 3.1 `proposal.md`
- **Why / Problem:** Caso de uso de mensajería y objetivo del cambio.
- **Target:** `WhatsApp Cloud API` (versión Graph API), Phone Number ID / WABA y backend receptor (Odoo, n8n, Node/Python).
- **Scope (In / Out):** Tipos de mensajes/plantillas/webhooks incluidos y lo que queda explícitamente fuera.
- **Risks & Dependencies:** Ventana de 24h, aprobación de plantillas en Meta, validación de firma `X-Hub-Signature-256`, manejo de tokens y límites de multimedia.

### 3.2 `specs/<capability>/spec.md` (estándar **ISO/IEC/IEEE 29148**)
Organiza los requisitos en delta specs estándar de OpenSpec:
- `## ADDED Requirements`
- `## MODIFIED Requirements`
- `## REMOVED Requirements`

Cada requisito debe cumplir **ISO/IEC/IEEE 29148** (`REQ-001`, trazable, sin ambigüedad, verificable con `DEBE`/`SHALL`) e incluir escenarios `#### Scenario: <nombre>` (`WHEN ... THEN ...`) cubriendo: envío exitoso, fuera de ventana de 24h (fallback a plantilla), verificación GET del webhook, firma HMAC inválida (`401`/`403`), deduplicación por `wamid` / idempotencia y manejo de errores de Graph API, para validarlos en `whatsapp-qa`.

### 3.3 `design.md` y registro **MADR**
- Arquitectura alineada con `area: "whatsapp2026"` (cita los `rel_path` consultados).
- Contratos exactos de payloads salientes (`/messages`) y webhooks entrantes (`entry[].changes[].value`), incluyendo extracción de `wamid`, `wa_id` / `BSUID`, `statuses` y `errors`.
- Estrategia de seguridad (app secret para `X-Hub-Signature-256`, `verify_token`, System User token en `.env` o credencial segura, nunca hardcodeado).
- Idempotencia, reintentos con backoff ante `429`/`5xx` y almacenamiento de estados.
- **Decisiones arquitectónicas en formato MADR** (`Status`, `Context and Problem Statement`, `Decision Drivers`, `Considered Options` y `Decision Outcome` con consecuencias, en `design.md` o `decisions/0001-<titulo>.md`).
- **Facilidad de Rollback vía API (obligatoria):** todo diseño debe incluir un endpoint o método invocable por API autenticada e idempotente para revertir estados, configuraciones o registros generados por la integración, con su escenario verificable en `specs/`.

### 3.4 `tasks.md`
Checklist ordenado y accionable (`- [ ] ...`) agrupado por fase (configuración/credenciales `.env`, webhook + verificación HMAC, cliente de envío/plantillas/media, persistencia/idempotencia, tests y `whatsapp-qa`) para que `whatsapp-apply` lo ejecute paso a paso.

## 4. Cierre de la propuesta
- Resume los archivos creados en `openspec/changes/<change-name>/`.
- Lista los `rel_path` de `whatsapp2026` consultados y cualquier pregunta abierta antes de pasar a `whatsapp-apply`.
