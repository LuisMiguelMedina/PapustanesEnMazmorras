---
name: n8n-qa
description: Audita una implementación OpenSpec en n8n verificando contratos y buenas prácticas contra el índice "n8n" en nous-brain, validación de JSON/expresiones/credenciales y pruebas end-to-end reales (webhook, API o UI). Úsala cuando el usuario pida hacer QA, auditar un workflow de n8n o probar casos de uso end-to-end.
---

# n8n + OpenSpec QA (`nous-brain`)

Verifica que la implementación de `openspec/changes/<change-name>/` en **n8n** cumpla al 100% con la especificación OpenSpec, la documentación oficial de n8n (`area: "n8n"`), la seguridad de credenciales y las pruebas end-to-end reales.

## 1. Alcance y fuentes de verdad
1. Lee `openspec/changes/<change-name>/`:
   - `proposal.md`, `specs/<capability>/spec.md`, `design.md` y `tasks.md`.
2. Revisa el JSON exportado/importado del workflow y la configuración de la instancia (`.env`, `/healthz`, credenciales asociadas).

## 2. Auditoría de contratos y estándares (`nous-brain` — `area: "n8n"`)
Contrasta el workflow implementado contra `nous-brain` (`brain_search` / `brain_get_doc` en `area: "n8n"`):

1. **Trazabilidad OpenSpec:**
   - ¿Cada requisito `ADDED` / `MODIFIED` / `REMOVED` y cada `Scenario` de `specs/` está cubierto?
   - ¿Todas las tareas de `tasks.md` están completadas (`[x]`)?
2. **Integridad de nodos y expresiones (`area: "n8n"`):**
   - ¿Todas las referencias `$json.*` corresponden realmente al nodo inmediatamente anterior? Si hay nodos intermedios que reemplazan `$json`, ¿se usa `$('Nombre del Nodo').item.json`?
   - ¿Las expresiones `={{ ... }}` son válidas para el evaluador de n8n (sin bucles/sentencias multilínea que devuelvan `null`)?
   - ¿Los nodos `IF` v2.2+ tienen `conditions.options` y `conditions.combinator`?
   - En `Execute Command` sobre Windows, ¿se evitan saltos de línea y comillas dobles internas que `cmd.exe` rompa?
3. **Seguridad y configuración de instancia:**
   - ¿Los tokens y API keys usan credenciales de n8n (`Header Auth`, etc.) en lugar de quedar visibles en headers crudos o logs de ejecución?
   - ¿Están habilitadas las variables necesarias en `.env` (ej. `NODES_EXCLUDE`, `N8N_BLOCK_ENV_ACCESS_IN_NODE`) y `/healthz` responde `HTTP 200`?
   - ¿No quedan copias duplicadas o borradores desactualizados del mismo workflow causando confusión?

## 3. Pruebas automatizadas y validación de sintaxis
1. Valida el JSON del workflow (sin BOM UTF-8) y evalúa las expresiones/scripts de los nodos `Code` con `node` (o `python`) antes de ejecutar en n8n.
2. Verifica conectividad con servicios dependientes (webhooks, credenciales, MCP/APIs, repositorios Git si aplica).
3. Registra exactamente qué comprobaciones se ejecutaron y su salida real.

## 4. Casos de uso end-to-end (Webhook / API / UI)
A partir de los `#### Scenario:` de `specs/<capability>/spec.md`, diseña y ejecuta una **matriz completa de User Cases** (prohibido probar solo el happy path):

1. **Happy path(s):** disparo real (Webhook / Manual / Cron) de principio a fin.
2. **Casos borde / límites:** payloads largos (>1000 caracteres si hay límites de API), comillas simples/dobles, saltos de línea, caracteres especiales (`$`, `&`, acentos).
3. **Manejo de errores y reintentos:** respuesta inválida, timeout, fallo controlado o rama `false` de `IF`.
4. **Seguridad y limpieza:** verificar que no se filtren secretos en logs/respuestas y limpiar o identificar claramente cualquier registro de prueba creado.

Documenta por cada User Case el estado (`PASS` / `FAIL`), el método utilizado y el comportamiento observado.

## 5. Loop de Corrección y Re-diagnóstico (hasta quedar 100% en verde)
QA opera como un **ciclo iterativo** hasta lograr una pasada completa sin errores:
1. Ejecuta las fases 2, 3 y 4.
2. Si hay fallos (`Critical` / `Major` o algún User Case en `FAIL`):
   - Consulta `area: "n8n"` en `nous-brain` antes de corregir el workflow o la configuración.
   - Re-importa el workflow (actualizando el ID correcto, sin crear duplicados) o reinicia la instancia si cambió `.env`.
   - Ejecuta un nuevo ciclo completo de validación.
3. *Única excepción de parada:* bloqueo externo irresoluble por el agente (credenciales faltantes del usuario, 2FA/SSO o servicio externo caído), reportándolo explícitamente.

## 6. Reporte final de QA
Presenta:
1. **Resumen de ciclos ejecutados** y correcciones aplicadas.
2. **Resultados de validación técnica** (JSON, expresiones, `/healthz`, dependencias).
3. **Matriz de User Cases** con evidencia `PASS` / `FAIL`.
4. **Veredicto:** `Aprobado para Archive (openspec archive)` (solo si cerró 100% en verde) o `Bloqueado` (indicando el bloqueo exacto).
