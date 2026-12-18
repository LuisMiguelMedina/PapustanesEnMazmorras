---
name: odoo19-qa
description: Audita una implementación OpenSpec en Odoo 19 verificando contratos de código contra odoo-19-code, estándares de odoo19 y Python314 en nous-brain, pruebas automatizadas y ejecución de casos de uso end-to-end con Cursor Browser. Úsala cuando el usuario pida hacer QA, revisar cumplimiento de specs/normas o probar user cases en Odoo 19.
---

# Odoo 19 + OpenSpec QA (`nous-brain` + Cursor Browser)

Verifica que la implementación de `openspec/changes/<change-name>/` en **Odoo 19.0** cumpla al 100% con la especificación OpenSpec, las normas de código y seguridad de Odoo 19, las pruebas automatizadas y los casos de uso reales en navegador.

## 1. Alcance y fuentes de verdad
1. Lee `openspec/changes/<change-name>/`:
   - `proposal.md`, `specs/<capability>/spec.md`, `design.md` y `tasks.md`.
2. Revisa las normas locales del proyecto si existen y los archivos creados o modificados por el cambio.

## 2. Auditoría de contratos y estándares (`nous-brain`)
Contrasta el código implementado contra `nous-brain` (`brain_search` / `brain_get_doc`):

1. **Trazabilidad OpenSpec y Diff:**
   - Revisa el `git diff` entre versiones / commits del módulo afectado para auditar qué cambió exactamente.
   - ¿Cada requisito `ADDED` / `MODIFIED` / `REMOVED` y cada `Scenario` de `specs/` está cubierto?
   - ¿Todas las tareas de `tasks.md` están completadas (`[x]`) sin desviaciones no autorizadas?
2. **Contratos con el core de Odoo 19 (`area: "odoo-19-code"`):**
   - ¿Los `_inherit`, llamadas `super()`, firmas de métodos (`import`, `unlink`, `commit`, `savepoint`, bloqueos) y XML IDs de `<xpath>` existen realmente en Odoo 19.0?
3. **Estándares oficiales de calidad y seguridad (`area: "odoo19"`):**
   - **ORM & Rendimiento:** `@api.depends` completos, sin queries N+1 en loops, `sudo()` estrictamente acotado, manejo de excepciones con `UserError` / `ValidationError` sin exponer trazas internas.
   - **Seguridad & Multi-compañía:** todo modelo nuevo tiene entrada en `ir.model.access.csv`; se respeta `allowed_company_ids` y permisos de grupo.
   - **Vistas & OWL:** herencia solo por `<xpath>`, sin estilos inline ni antipatrones JS/OWL.
   - **Estilo y limpieza:** linters (`ruff`, `black`) y convenciones de nombres sin código muerto ni `print()`.
4. **Reglamento más reciente de Python (`area: "Python314"`):**
   - Consulta `brain_search` / `brain_get_doc` en `area: "Python314"` para verificar uso correcto de la biblioteca estándar, tipado, manejo de excepciones y convenciones actuales de Python, manteniendo compatibilidad con el mínimo de Odoo 19 (`3.10`).
5. **Estándar de Testing Multicapa (`area: "engineering-standards"` y `area: "ejemplo_estilo"`):**
   - Consulta `brain_search(area="engineering-standards", query="estandar testing API SSH")` (`estandar_testing_qa.md`) y aplica obligatoriamente todas sus capas sin sustituir una por otra.

## 3. Pruebas automatizadas y validación obligatoria en 2 capas (Modo API + Modo SSH)
Ambas capas de backend (**Modo API** y **Modo SSH**) son **OBLIGATORIAS** en todo ciclo de QA porque evalúan capas distintas del sistema (lógica de aplicación/RPC vs transacciones, bloqueos y estado físico en PostgreSQL). **Está prohibido aprobar QA con una sola capa.**

La mayoría de las instancias de Odoo 19 operan en la nube (Odoo Online / Odoo.sh), por lo que **no asumas ni busques un `odoo-bin` o servidor local** salvo que el proyecto lo configure explícitamente.

1. **Capa 0 — Linters y pruebas locales del repo:**
   - Ejecuta linters (`ruff check .`, `black --check .` o equivalentes) y tests unitarios locales disponibles.
2. **Capa 1 (OBLIGATORIA) — Pruebas funcionales y de User Cases vía API usando `.env`:**
   - Busca el archivo `.env` del proyecto (sin imprimir ni exponer secretos/API keys en el reporte) para obtener la configuración de conexión a la instancia en la nube (ej. `ODOO_URL`, `ODOO_DB`, `ODOO_USER` / `ODOO_LOGIN`, `ODOO_API_KEY` / `ODOO_PASSWORD`).
   - Si falta `.env` o alguna variable requerida, detente con veredicto **`Bloqueado`** y pide las variables faltantes sin inventar endpoints ni credenciales.
   - Ejecuta scripts/tests de integración por API (XML-RPC, JSON-RPC o JSON-2 según `area: "odoo19"`) contra la URL del `.env` **siguiendo el mismo camino del botón/acción real**, ejecutando **cada intento en su propia llamada independiente** (con `commit`/`rollback` reales en BD, no solo bajo `--test-enable`).
   - **Fuerza errores a propósito** (ej. totales distintos, líneas/productos faltantes, fallos al confirmar, borradores previos con otro monto) y valida:
     - **Autenticación y permisos por rol/compañía (`allowed_company_ids`):** no le pidas al usuario humano que cree usuarios o ejecute pruebas manualmente. **Siempre que verifiques que `ODOO_URL`/`ODOO_DB` corresponde a staging** (nunca producción), busca primero si ya existe algún **usuario temporal de QA** (ej. prefijo `qa_temp_` / `qa.temp.`, incluso archivado `active=False`) y **reutilízalo** ajustándole grupos y compañías; solo crea uno nuevo si no existe ninguno reutilizable. Al terminar, **archívalo (`active=False`) o revierte sus permisos** (o elimínalo si no tiene referencias) para no acumular basura.
     - Creación, lectura, escritura, campos computados, restricciones (`ValidationError` / `UserError` claros sin traceback interno) y acciones de flujo.
     - Limpieza o rollback de registros de prueba creados en staging.
3. **Capa 2 (OBLIGATORIA) — Pruebas transaccionales y de integridad por SSH:**
   - Conéctate por SSH usando **únicamente las 3 claves del `.env`**: `MITICA_QA_SSH_HOST`, `MITICA_QA_SSH_PORT` y `MITICA_QA_SSH_USER`. **No exijas `MITICA_QA_PG_*` ni busques credenciales en el build**; si el host ya expone `$PGDATABASE` / `odoo-bin shell` (o un contenedor Postgres local si existiera), trabaja directo sobre la sesión SSH con la configuración propia del host (y solo usa túnel `ssh -N -L 5433:127.0.0.1:5433` si `MITICA_QA_PG_*` está explícitamente configurado).
   - **Tolerancia ante builds de staging y política de 3 reintentos:** La conexión SSH puede fallar temporalmente si **staging está ejecutando un build** (por ejemplo, tras cambios recientes de otros agentes). **Antes de dar la conexión por fallida**, reintenta la conexión SSH hasta **3 veces** (con breve espera entre intentos). **Solo después de que la conexión SSH falle 3 veces consecutivas**, sigue los pasos del **pre-push** (y si sigue inaccesible o faltan las 3 claves SSH en `.env`, repórtalo como **`Bloqueado`**; nunca apruebes QA solo con API).
   - Reproduce por SSH (vía `odoo-bin shell` / `$PGDATABASE` o Postgres aislado) el orden exacto de operaciones ORM/SQL, inspecciona bloqueos (`pg_locks` / `pg_stat_activity`) y valida `COMMIT`/`ROLLBACK` reales.
   - **Después de cada intento fallido forzado**, verifica directamente en PostgreSQL/ORM que **no queden borradores ni registros huérfanos** y que los registros/borradores previos sigan intactos.
4. Registra exactamente qué comandos/scripts se corrieron en Capa 1 (API) y Capa 2 (SSH) y su resultado real (sin omitir fallos ni pruebas saltadas).

## 4. Casos de uso end-to-end (API + Cursor Browser)
A partir de los `#### Scenario:` de `specs/<capability>/spec.md`, define y ejecuta una **matriz completa de User Cases** (tanto en API `.env` como en UI cuando aplique). **Está prohibido probar solo el happy path:**

- **Cobertura mínima obligatoria (cada uno como User Case separado y probado individualmente):**
  1. **Happy path(s):** flujo(s) principal(es) completo(s) de principio a fin.
  2. **Casos borde / límites:** campos vacíos/opcionales, valores límite, duplicados, cancelación o retroceso de estados.
  3. **Validaciones y errores:** entradas inválidas que deben mostrar `ValidationError` / `UserError` claros en UI/API sin romper la pantalla ni arrojar tracebacks.
  4. **Permisos y multi-compañía:** usuario sin permisos (debe bloquear correctamente) y cambio/aislamiento de compañía (`allowed_company_ids`).
  5. **Persistencia:** recargar la vista o reconsultar vía API después de guardar/ejecutar acciones para confirmar que el estado persistió.

1. **Regla obligatoria para cambios en vistas (UI):**
   - **Si se creó o modificó cualquier vista** (`views/*.xml`, `ir.ui.view`, `<xpath>`, templates QWeb/OWL/POS, menús o wizards), es **OBLIGATORIO** diseñar y ejecutar **todos los User Cases anteriores en UI** (en **Cursor Browser** contra la `ODOO_URL` del `.env` y, cuando corresponda, tests/tours de UI en el módulo). **No se puede probar solo el happy path en UI ni aprobar QA solo con pruebas de API si hubo cambios en vistas.**
   - Si el cambio es puramente backend/modelo sin tocar vistas ni OWL/POS, valida todos esos User Cases por API vía `.env`.
2. **Ejecución en Cursor Browser (obligatoria si hubo cambios en vistas):**
   - Abre en **Cursor Browser** la `ODOO_URL` del `.env` (nunca `localhost` salvo que `.env` apunte ahí).
   - Navega por el menú o acción correspondiente hasta la vista/pantalla del cambio.
   - Interactúa como usuario real: crea/edita registros, valida campos visibles/ocultos/readonly, ejecuta botones, wizards, flujos de POS o reportes **tanto en vista de escritorio como en viewport de celular (móvil)**.
   - Verifica persistencia tras recargar y revisa la consola del navegador / peticiones RPC para confirmar que no hay errores JS ni tracebacks de Odoo.
   - Si el login en navegador está bloqueado por 2FA/SSO, repórtalo explícitamente como **bloqueo de UI pendiente de validación** (nunca lo des por aprobado solo con API).
3. **Evidencia:** documenta por cada User Case el estado (`PASS` / `FAIL`), método (`API .env` / `Cursor Browser`) y comportamiento observado.

## 5. Loop de Corrección y Re-diagnóstico (hasta quedar 100% en verde)
QA **no se detiene en el primer reporte de fallos ni a mitad de la matriz**: opera como un **ciclo iterativo autónomo** hasta lograr una pasada completa sin errores. **Está PROHIBIDO detenerse a pedir confirmación ("¿quieres que lo haga?") o emitir un veredicto parcial mientras existan casos pendientes en el entorno activo** (por ejemplo, si los primeros 80 registros están en `OK` y hay que filtrar para probar un `error`, o si falta probar otro usuario/compañía en staging, hazlo directamente).

1. **Diagnóstico del ciclo:** ejecuta las fases 2, 3 y 4 (auditoría de estándares/contratos, linters/tests, API `.env` y User Cases / Cursor Browser).
2. **Evaluación de salida:**
   - **Todo en verde** (`0` hallazgos `Critical`/`Major`, `0` errores de linter/test y **100% de User Cases en `PASS`**) → sal del loop y entrega el reporte final aprobado.
   - **Hay fallos** → pasa al paso 3.
3. **Corrección:**
   - Corrige cada fallo directamente en el código o vistas (consultando `odoo-19-code`, `odoo19` y `Python314` en `nous-brain` antes de editar; prohibido saltar tests o relajar aserciones).
   - Si en la corrección tocas alguna vista, se mantiene obligatoria la batería completa de pruebas de UI.
4. **Re-diagnóstico:** vuelve al paso 1 ejecutando un **nuevo ciclo completo** de validación sobre la versión corregida. Repite hasta que un ciclo completo cierre **todo en verde**.
   - *Única excepción de parada:* si existe un bloqueo externo irresoluble por el agente (falta `.env`, credenciales inválidas, SSH caído tras 3 intentos, 2FA/SSO en navegador o caída del entorno), detente y repórtalo como `Bloqueado`. Si solo faltan casos por ejecutar (ej. error en UI o multi-compañía) y el entorno responde, **no te detengas ni uses `Bloqueado`**: complétalos antes de emitir el veredicto.

## 6. Reporte final de QA (solo al cerrar un ciclo en verde o por bloqueo externo)
Presenta un reporte claro y accionable:
1. **Resumen de ciclos ejecutados:** cuántos ciclos tomó llegar a verde y qué correcciones se aplicaron en cada iteración.
2. **Resultados de linters y tests automatizados** del último ciclo en verde.
3. **Matriz de User Cases (Capa 1 API `.env` + Capa 2 SSH `mitica_qa` + Capa 3 UI Cursor Browser)** del último ciclo con evidencia `PASS` / `FAIL`.
4. **Veredicto (elige exactamente uno según evidencia):**
   - `Aprobado para Archive (openspec archive)`: solo si el último ciclo cerró 100% en `PASS` en **todas** las capas obligatorias (Capa 1 API + Capa 2 SSH + Capa 3 UI si hubo vistas).
   - `No aprobado: cobertura pendiente`: si quedaron casos sin ejecutar o fallos abiertos sin existir bloqueo externo.
   - `Bloqueado`: **exclusivamente** por bloqueo externo (falta `.env`, SSH caído tras 3 intentos, 2FA/SSO o entorno caído).
