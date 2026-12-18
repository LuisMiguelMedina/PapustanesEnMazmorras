---
name: odoo19-apply
description: Implementa paso a paso un cambio OpenSpec (openspec/changes/<change-name>/tasks.md) en Odoo 19 consultando el código fuente oficial (area "odoo-19-code"), las guías de calidad de Odoo 19 (area "odoo19") y la documentación de Python 3.14 (area "Python314") en nous-brain. Úsala cuando el usuario pida aplicar, implementar o desarrollar una propuesta OpenSpec en Odoo 19.
---

# Odoo 19 + OpenSpec Apply (`nous-brain`)

Ejecuta `openspec/changes/<change-name>/tasks.md` tarea por tarea para **Odoo 19.0**, combinando la especificación OpenSpec con el código fuente real (`area: "odoo-19-code"`) y los estándares oficiales (`area: "odoo19"`) en `nous-brain`.

## 1. Lectura del cambio OpenSpec
1. Lee completos los archivos del cambio en `openspec/changes/<change-name>/`:
   - `proposal.md`
   - `specs/<capability>/spec.md`
   - `design.md`
   - `tasks.md`
2. Respeta cualquier constitución o regla local del repositorio (por ejemplo convenciones del proyecto, multi-compañía, idioma de UI/logs).

## 2. Consulta obligatoria antes de editar código
Antes de implementar cada modelo, vista, método o componente OWL:

### 2.1 Código fuente real de Odoo 19 (`area: "odoo-19-code"`)
Usa `brain_search` y `brain_get_doc` en `area: "odoo-19-code"` para verificar:
- Definición exacta del modelo base (`_name`, campos existentes, métodos a extender con `_inherit` y `super()`).
- Firmas exactas de métodos en Odoo 19.0 (sin asumir firmas de Odoo 16/17/18).
- XML IDs reales de vistas, acciones, menús y grupos de seguridad para construir `<xpath>` seguros.
- Componentes OWL, servicios y templates reales si se extiende frontend o POS.

### 2.2 Estándares oficiales de calidad (`area: "odoo19"`)
Usa `brain_search` y `brain_get_doc` en `area: "odoo19"` para alinear el código con las guías oficiales de Odoo 19:
- **Coding guidelines & ORM:** `@api.depends`, `@api.constrains`, `@api.model_create_multi`, batching sin N+1, sin `cr.commit()` innecesarios, `sudo()` acotado al mínimo indispensable.
- **Seguridad:** `ir.model.access.csv` para todo modelo nuevo, reglas de registro (`ir.rule`), respeto a `allowed_company_ids` y permisos de usuario.
- **Vistas y OWL:** herencia exclusivamente por `<xpath>`, nomenclatura estándar de XML IDs (`<modulo>.<tipo>_<descripcion>`), componentes OWL 2 limpios con `static props` y servicios.
- **Tests:** pruebas unitarias/funcionales cubriendo happy path, validaciones y casos borde según la guía oficial de testing de Odoo 19.

### 2.3 Referencia de Python (`area: "Python314"`)
Usa `brain_search` y `brain_get_doc` en `area: "Python314"` para consultar la biblioteca estándar, tipado, manejo de excepciones y buenas prácticas más recientes de Python al escribir código, respetando siempre el rango soportado por Odoo 19 (**Python 3.10–3.14**).

> **Regla estricta:** Nunca adivines un campo, método o XML ID de Odoo 19. Si no aparece en `nous-brain`, búscalo con otro término antes de escribir código.

## 3. Ejecución controlada de `tasks.md`
1. Ejecuta las tareas de `tasks.md` en el orden definido.
2. No agregues funcionalidad fuera de `specs/` ni modifiques el diseño sin actualizar primero `design.md` / `specs/` (si detectas un hueco en la spec, detente y repórtalo al usuario).
3. Al completar cada tarea verificable, marca `[x]` en `openspec/changes/<change-name>/tasks.md`.
4. Ejecuta las pruebas y linters locales disponibles (`ruff`, `black`, tests del módulo) conforme avances.

## 4. Criterios de aceptación para terminar (`ISO/IEC 25010:2023`)
Consulta `brain_search(area="engineering-standards", query="ISO 25010 Conventional Commits")` y verifica antes de ejecutar `commit & push`:
- **Adecuación funcional:** 100% de los requisitos y escenarios de `specs/` cubiertos sin funcionalidad fuera de alcance.
- **Eficiencia de rendimiento:** *time behaviour*, *resource utilization* y *capacity* (sin queries N+1, batching en ORM/SQL, sin bloqueos innecesarios).
- **Compatibilidad:** herencia limpia (`_inherit` + `super()`, `<xpath>`) sin romper módulos existentes.
- **Capacidad de interacción:** mensajes accionables en español y flujos consistentes en escritorio/móvil.
- **Fiabilidad:** manejo explícito de fallos (`ValidationError`/`UserError`), idempotencia y cero corrupción de estado.
- **Seguridad:** `ir.model.access.csv`, `allowed_company_ids`, `sudo()` acotado y cero secretos expuestos.
- **Mantenibilidad:** código modular, tipado, docstrings, `ruff` y `black` en verde.
- **Flexibilidad y Seguridad operacional (*Safety*):** configuración parametrizada sin hardcodeo y operación segura ante reintentos o errores.

## 5. Commit & Push obligatorio (`conventionalcommits.org`)
Al finalizar todas las tareas de `tasks.md` y validar linters/tests locales, **siempre** realiza `commit` y `push`:
1. **Formato obligatorio — Conventional Commits v1.0.0 (`https://www.conventionalcommits.org/`):**
   - Estructura: `<type>[scope opcional]: <descripción>` (ej. `feat(mit_sat): add preview retry queue`, `fix(mit_hr_payroll_mx): cap illness pay to 3 days`).
   - Tipos estándar: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`. Usa `!` (ej. `feat(scope)!: ...`) o footer `BREAKING CHANGE:` si rompe compatibilidad.
2. **Flujo `git commit` + `git push`:**
   - Verifica `git status` y prepara únicamente los archivos del cambio (nunca `.env`, secretos ni temporales).
   - Verifica que la rama remota exista (`git ls-remote --heads origin <rama>`) sin crear ramas locales (`git checkout -b` prohibido por constitución) y haz `git push origin <rama>`.

## 6. Entrega de implementación
Al finalizar todas las tareas:
- Resume los archivos creados/modificados y las tareas marcadas en `tasks.md`.
- Reporta el **hash del commit**, el **mensaje Conventional Commit** y la **rama** del `push`.
- Lista las consultas clave realizadas en `odoo-19-code`, `odoo19` y `Python314`.
- Indica que el cambio está listo para auditoría y pruebas de usuario con `odoo19-qa`.
