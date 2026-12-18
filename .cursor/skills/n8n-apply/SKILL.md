---
name: n8n-apply
description: Implementa paso a paso un cambio OpenSpec (openspec/changes/<change-name>/tasks.md) en n8n priorizando la documentación oficial de n8n (area "n8n") y apoyándose en NodeJS26 o Python314 en nous-brain. Úsala cuando el usuario pida aplicar, implementar o modificar workflows, nodos o scripts de n8n a partir de una propuesta OpenSpec.
---

# n8n + OpenSpec Apply (`nous-brain`)

Ejecuta `openspec/changes/<change-name>/tasks.md` tarea por tarea para **n8n**, combinando la especificación OpenSpec con la documentación oficial (`area: "n8n"`) en `nous-brain`.

## 1. Lectura del cambio OpenSpec
1. Lee completos los archivos del cambio en `openspec/changes/<change-name>/`:
   - `proposal.md`
   - `specs/<capability>/spec.md`
   - `design.md`
   - `tasks.md`
2. Identifica si el workflow corre en instancia local, Docker o servidor remoto, y qué credenciales o variables de entorno requiere.

## 2. Consulta obligatoria antes de editar (`nous-brain`)
Antes de crear o modificar nodos, expresiones, credenciales o scripts auxiliares:

### 2.1 Documentación oficial de n8n (`area: "n8n"`)
Usa `brain_search` y `brain_get_doc` en `area: "n8n"` como **referencia prioritaria** para verificar:
- Nombre técnico del nodo (`type`), `typeVersion` y estructura exacta de `parameters` (por ejemplo `conditions.options` y `conditions.combinator` en nodos `IF` v2.2+).
- Reglas del motor de expresiones (`={{ ... }}`): mantener expresiones simples de una sola evaluación y mover bucles, `const`/`let` o transformaciones complejas a nodos `Code`.
- Referencias entre nodos: usar `$('Nombre del Nodo').item.json` siempre que un nodo intermedio (como `Execute Command` o `HTTP Request`) reemplace `$json`.
- Manejo seguro de credenciales (`Header Auth`, `OAuth2`, credenciales custom) para no exponer tokens en el historial de ejecuciones.
- Variables de entorno relevantes (`N8N_BLOCK_ENV_ACCESS_IN_NODE`, `NODES_EXCLUDE`, `EXECUTIONS_DATA_PRUNE`, webhooks).

### 2.2 Código en nodos `Code` y scripts auxiliares (`area: "NodeJS26"` / `area: "Python314"`)
- Si escribes JavaScript en nodos `Code` o extensiones Node.js, consulta `area: "NodeJS26"`.
- Si escribes scripts Python auxiliares, consulta `area: "Python314"`.
- En Windows (`Execute Command` vía `cmd.exe` + PowerShell), evita here-strings multilínea y comillas dobles internas `\"`: genera el payload en Base64 UTF-8 dentro de un nodo `Code` previo y usa comillas simples `'...'` en los argumentos de PowerShell.

> **Regla estricta:** Nunca adivines un parámetro de nodo, `typeVersion` o variable de entorno de n8n. Si no aparece en `nous-brain` (`area: "n8n"`), búscalo con otro término antes de editar el JSON.

## 3. Ejecución controlada de `tasks.md`
1. Ejecuta las tareas de `tasks.md` en el orden definido.
2. Valida que el JSON del workflow sea válido, sin BOM UTF-8 al importarlo con `n8n import:workflow`, y que todas las expresiones JS y conexiones apunten a nodos existentes.
3. No agregues funcionalidad fuera de `specs/` ni cambies el diseño sin actualizar primero `design.md` / `specs/`.
4. Al completar cada tarea verificable, marca `[x]` en `openspec/changes/<change-name>/tasks.md`.

## 4. Criterios de aceptación para terminar (`ISO/IEC 25010:2023`)
Antes de dar por terminado `apply` y ejecutar `commit & push`, verifica que el workflow/código cumpla **ISO/IEC 25010:2023**:
- **Adecuación funcional** (100% de `specs/`), **Eficiencia de rendimiento** (*time behaviour*, *resource utilization*, *capacity*), **Compatibilidad** (nodos/versiones y expresiones), **Fiabilidad** (reintentos/errores controlados), **Seguridad** (credenciales n8n sin secretos en logs), **Mantenibilidad** (nodos `Code` limpios), **Flexibilidad** (variables `.env`) y **Seguridad operacional (*Safety*)**.

## 5. Commit & Push obligatorio (`conventionalcommits.org`)
Al finalizar todas las tareas de `tasks.md`, **siempre** realiza `commit` y `push` en el repositorio del proyecto:
1. **Formato obligatorio — Conventional Commits v1.0.0 (`https://www.conventionalcommits.org/`):**
   - Estructura: `<type>[scope opcional]: <descripción>` (ej. `feat(n8n): add retry loop to workflow`, `fix(n8n): sanitize webhook payload`).
   - Tipos estándar: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore` (y `!` / `BREAKING CHANGE:` si aplica).
2. **Flujo `git commit` + `git push`:**
   - Verifica `git status`, prepara solo los archivos del cambio (nunca `.env` ni credenciales) y haz `git commit` + `git push origin <rama>`.

## 6. Entrega de implementación
Al finalizar todas las tareas:
- Resume los archivos/workflows creados o actualizados (y si se importaron en la instancia de n8n).
- Reporta el **hash del commit**, el **mensaje Conventional Commit** y la **rama** del `push`.
- Lista las consultas clave realizadas en `area: "n8n"` (y `NodeJS26`/`Python314` si aplicó).
- Indica que el cambio está listo para auditoría y pruebas end-to-end con `n8n-qa`.
