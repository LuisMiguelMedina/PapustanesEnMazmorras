---
name: whatsapp-apply
description: Implementa paso a paso un cambio OpenSpec (openspec/changes/<change-name>/tasks.md) para WhatsApp Business Platform / Cloud API priorizando la documentación oficial (area "whatsapp2026") y apoyándose en Python314, NodeJS26, n8n u odoo19 en nous-brain. Úsala cuando el usuario pida implementar webhooks, envíos, plantillas, multimedia o flujos de WhatsApp Cloud API a partir de una propuesta OpenSpec.
---

# WhatsApp Cloud API + OpenSpec Apply (`nous-brain`)

Ejecuta `openspec/changes/<change-name>/tasks.md` tarea por tarea para **WhatsApp Business Platform / Cloud API**, combinando la especificación OpenSpec con la documentación oficial (`area: "whatsapp2026"`) en `nous-brain`.

## 1. Lectura del cambio OpenSpec
1. Lee completos los archivos del cambio en `openspec/changes/<change-name>/`:
   - `proposal.md`
   - `specs/<capability>/spec.md`
   - `design.md`
   - `tasks.md`
2. Respeta las convenciones y reglas del proyecto destino (Python, Node.js, n8n u Odoo 19).

## 2. Consulta obligatoria antes de editar código (`nous-brain`)
Antes de implementar cada endpoint, webhook, plantilla o cliente de mensajería:

### 2.1 Documentación oficial de WhatsApp (`area: "whatsapp2026"`)
Usa `brain_search` y `brain_get_doc` en `area: "whatsapp2026"` como **fuente prioritaria** para verificar:
- **Envío de mensajes:** estructura exacta de `messaging_product: "whatsapp"`, `recipient_type`, `to`, `type` (`text`, `template`, `interactive`, `image`, `document`, `audio`), componentes de plantillas (`header`, `body`, `button`, `language.code`) y respuestas (`messages[0].id` / `wamid`).
- **Webhooks:** handshake `GET` (`hub.mode === "subscribe"`, `hub.verify_token`, devolver `hub.challenge` como texto plano `200`), verificación criptográfica de `X-Hub-Signature-256` (HMAC-SHA256 sobre el raw body con `APP_SECRET`), respuesta rápida `200 OK` e idempotencia por `wamid` ante reintentos de Meta.
- **Multimedia y Flows:** subida/descarga con `/media`, límites de tamaño/MIME y cifrado/respuestas si usa WhatsApp Flows.
- **Errores y ventana de 24h:** manejo explícito de códigos de error oficiales de Cloud API (ej. ventana cerrada `131047`, rate limit `130429`/`131056`, opt-out, plantilla no aprobada) sin exponer tokens ni trazas internas.

### 2.2 Stack de implementación (`Python314` / `NodeJS26` / `n8n` / `odoo19`)
- Consulta `area: "Python314"`, `area: "NodeJS26"`, `area: "n8n"` o `area: "odoo19"` / `area: "odoo-19-code"` según el runtime donde se implemente.
- Todas las credenciales (`WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`) deben leerse de `.env` o credenciales seguras, nunca hardcodeadas.

> **Regla estricta:** Nunca adivines un campo del payload de Graph API, nombre de header o código de error de WhatsApp. Si no aparece en `nous-brain` (`area: "whatsapp2026"`), búscalo con otro término antes de escribir código.

## 3. Ejecución controlada de `tasks.md`
1. Ejecuta las tareas de `tasks.md` en el orden definido.
2. No agregues funcionalidad fuera de `specs/` ni cambies contratos sin actualizar primero `design.md` / `specs/`.
3. Al completar cada tarea verificable, marca `[x]` en `openspec/changes/<change-name>/tasks.md`.
4. Ejecuta los linters y tests unitarios locales conforme avances (mockeando Graph API si no hay token de pruebas, y probando payloads reales de webhook con firma `X-Hub-Signature-256` válida e inválida).

## 4. Criterios de aceptación para terminar (`ISO/IEC 25010:2023`)
Antes de dar por terminado `apply` y ejecutar `commit & push`, verifica que la implementación cumpla **ISO/IEC 25010:2023**:
- **Adecuación funcional** (100% de `specs/`), **Eficiencia de rendimiento** (respuesta rápida `200 OK` en webhook), **Compatibilidad** (payloads Graph API), **Fiabilidad** (idempotencia por `wamid`, manejo de errores 24h), **Seguridad** (verificación HMAC `X-Hub-Signature-256`, secretos en `.env`), **Mantenibilidad** (linters/tests en verde), **Flexibilidad** y **Seguridad operacional (*Safety*)**.

## 5. Commit & Push obligatorio (`conventionalcommits.org`)
Al finalizar todas las tareas de `tasks.md` y pasar linters/tests locales, **siempre** realiza `commit` y `push`:
1. **Formato obligatorio — Conventional Commits v1.0.0 (`https://www.conventionalcommits.org/`):**
   - Estructura: `<type>[scope opcional]: <descripción>` (ej. `feat(whatsapp): add hmac webhook verification`, `fix(whatsapp): handle 24h window error 131047`).
   - Tipos estándar: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore` (y `!` / `BREAKING CHANGE:` si aplica).
2. **Flujo `git commit` + `git push`:**
   - Verifica `git status`, prepara solo los archivos del cambio (nunca `.env` ni tokens) y haz `git commit` + `git push origin <rama>`.

## 6. Entrega de implementación
Al finalizar todas las tareas:
- Resume los archivos creados/modificados y las tareas marcadas en `tasks.md`.
- Reporta el **hash del commit**, el **mensaje Conventional Commit** y la **rama** del `push`.
- Lista las consultas clave realizadas en `area: "whatsapp2026"` (y las áreas complementarias usadas).
- Indica que el cambio está listo para auditoría y pruebas end-to-end con `whatsapp-qa`.
