---
name: whatsapp-qa
description: Audita una implementación OpenSpec de WhatsApp Cloud API verificando contratos contra el índice "whatsapp2026" en nous-brain, seguridad de webhooks (HMAC, verify_token), manejo de ventana 24h/plantillas/errores y pruebas end-to-end por API/webhook. Úsala cuando el usuario pida hacer QA, auditar o probar flujos de WhatsApp Business Platform.
---

# WhatsApp Cloud API + OpenSpec QA (`nous-brain`)

Verifica que la implementación de `openspec/changes/<change-name>/` para **WhatsApp Business Platform / Cloud API** cumpla al 100% con la especificación OpenSpec, la documentación oficial (`area: "whatsapp2026"`), la seguridad de webhooks y la matriz completa de pruebas.

## 1. Alcance y fuentes de verdad
1. Lee `openspec/changes/<change-name>/`:
   - `proposal.md`, `specs/<capability>/spec.md`, `design.md` y `tasks.md`.
2. Revisa los archivos creados o modificados y la configuración `.env` / credenciales (sin imprimir ni exponer secretos).

## 2. Auditoría de contratos y seguridad (`nous-brain` — `area: "whatsapp2026"`)
Contrasta el código implementado contra `nous-brain` (`brain_search` / `brain_get_doc` en `area: "whatsapp2026"`):

1. **Trazabilidad OpenSpec:**
   - ¿Cada requisito `ADDED` / `MODIFIED` / `REMOVED` y cada `Scenario` de `specs/` está cubierto?
   - ¿Todas las tareas de `tasks.md` están completadas (`[x]`)?
2. **Contratos oficiales de Cloud API (`area: "whatsapp2026"`):**
   - ¿Los payloads salientes (`/messages`, plantillas, interactivos, media) coinciden exactamente con el esquema oficial de Cloud API?
   - ¿Se respeta la ventana de 24h y se usa `template` cuando corresponde?
   - ¿Los webhooks procesan correctamente mensajes entrantes, `statuses` (`sent`, `delivered`, `read`, `failed`) y `errors`?
3. **Seguridad, idempotencia y resiliencia:**
   - ¿El webhook valida `hub.verify_token` en `GET` y la firma `X-Hub-Signature-256` (HMAC-SHA256 sobre raw body) en `POST`?
   - ¿Existe deduplicación por `wamid` para no procesar dos veces reintentos de Meta?
   - ¿Hay manejo de rate limits (`429`/`130429`) y errores transitorios sin exponer tokens ni trazas?
   - ¿Todos los tokens/secrets provienen de `.env` o gestor de credenciales y nunca aparecen en logs ni commits?

## 3. Pruebas automatizadas y de contrato
1. Ejecuta linters (`ruff`, `black`, `eslint`, etc.) y tests unitarios/de integración locales.
2. Verifica con payloads reales/simulados de Cloud API:
   - `GET` webhook handshake (token válido → `200` + `hub.challenge`; inválido → `403`).
   - `POST` webhook con `X-Hub-Signature-256` válida vs inválida/ausente.
   - Procesamiento de mensajes entrantes y actualizaciones de estado (`sent`/`delivered`/`read`/`failed`).
   - Reentrega duplicada del mismo `wamid` (debe ser idempotente).

## 4. Casos de uso end-to-end (`.env` / API / Webhook)
A partir de los `#### Scenario:` de `specs/<capability>/spec.md`, ejecuta la **matriz completa de User Cases** (prohibido probar solo el happy path):

1. **Happy path(s):** envío de mensaje/plantilla y/o recepción completa de webhook con persistencia verificada.
2. **Casos borde / límites:** número sin código de país o formato alterno, texto largo, caracteres especiales/acentos, archivo multimedia o parámetros vacíos.
3. **Ventana de 24h y errores de Graph API:** respuesta controlada ante error de ventana cerrada (`131047`), plantilla faltante/inválida o rate limit (`429`).
4. **Seguridad e idempotencia:** firma HMAC inválida rechazada, `verify_token` inválido rechazado y `wamid` duplicado ignorado sin efectos secundarios.

Documenta por cada User Case el estado (`PASS` / `FAIL`), método y comportamiento observado. Si falta `.env` o acceso a un número de prueba real de Meta para envíos en vivo, márcalo explícitamente sin inventar resultados.

## 5. Loop de Corrección y Re-diagnóstico (hasta quedar 100% en verde)
QA opera como un **ciclo iterativo** hasta lograr una pasada completa sin errores:
1. Ejecuta las fases 2, 3 y 4.
2. Si hay fallos (`Critical` / `Major` o algún User Case en `FAIL`):
   - Consulta `area: "whatsapp2026"` en `nous-brain` antes de corregir el código.
   - Aplica la corrección sin saltar tests ni relajar aserciones.
   - Ejecuta un nuevo ciclo completo de validación.
3. *Única excepción de parada:* bloqueo externo irresoluble por el agente (falta de `WHATSAPP_TOKEN`, `WHATSAPP_APP_SECRET`, plantilla pendiente de aprobación en Meta o caída de API externa), reportándolo explícitamente.

## 6. Reporte final de QA
Presenta:
1. **Resumen de ciclos ejecutados** y correcciones aplicadas.
2. **Resultados de linters y tests automatizados**.
3. **Matriz de User Cases** con evidencia `PASS` / `FAIL`.
4. **Veredicto:** `Aprobado para Archive (openspec archive)` (solo si cerró 100% en verde) o `Bloqueado` (indicando el bloqueo exacto).
