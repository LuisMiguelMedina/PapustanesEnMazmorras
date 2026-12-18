---
name: SystemDocs
description: Organiza, normaliza e indexa la documentación completa de un repositorio o sistema en la carpeta docs/ siguiendo la normativa ISO/IEC/IEEE 15289 (con soporte para diagramas Mermaid en .md), migrando documentación dispersa o no indexada, generando un índice propio en cada subcarpeta de docs/ y vinculando todos los índices en el README.md raíz. Úsala cuando el usuario invoque /SystemDocs o pida documentar, ordenar, estandarizar o indexar la documentación de un sistema.
---

# SystemDocs — Documentación del Sistema (`ISO/IEC/IEEE 15289`)

Organiza, estandariza e indexa toda la documentación técnica y funcional de un sistema o repositorio dentro de `docs/` conforme a **ISO/IEC/IEEE 15289** (*Content of life-cycle information items*), incluyendo diagramas en Markdown (`.md`) y navegación completa desde el `README.md` raíz.

> **Regla de Oro:** Nunca inventes comportamiento, endpoints ni tablas. Antes de redactar o migrar documentos, consulta `brain_search(area="engineering-standards", query="ISO 15289 MADR")` en `nous-brain` para validar la estructura normativa. Toda documentación migrada o redactada debe basarse en archivos reales del repositorio y preservar íntegramente el conocimiento técnico existente.

---

## 1. Descubrimiento e Inventario (`Discovery & Audit`)

1. **Ubica o crea `docs/`** en la raíz del repositorio/sistema.
2. **Escanea todo el repositorio** para detectar documentación existente no indexada o dispersa (`*.md`, `*.txt`, `openspec/`, `README*` en subcarpetas, guías técnicas, notas de arquitectura/operación).
3. **Clasifica los apartados del sistema** en subcarpetas claras dentro de `docs/` según los tipos de elementos de información de **ISO/IEC/IEEE 15289** (*Descripción, Especificación, Plan, Procedimiento, Reporte, Registro*):
   - `docs/01-architecture/` — Descripción del sistema, arquitectura, diagramas, decisiones **MADR** (`ADR`).
   - `docs/02-requirements/` — Especificaciones de requisitos (**ISO/IEC/IEEE 29148**), casos de uso y `openspec/`.
   - `docs/03-design/` — Diseño técnico, modelos de datos (`erDiagram`), APIs, secuencias e integraciones.
   - `docs/04-operations/` — Instalación, despliegue, `.env`, runbooks, CI/CD, monitoreo y rollback.
   - `docs/05-quality-security/` — Estándares de QA, pruebas multicapa, seguridad y rendimiento.
   - `docs/06-guides/` — Guías de usuario, administración y onboarding.
   *(Si el proyecto ya usa nombres de subcarpetas propios dentro de `docs/`, respétalos o mapea claramente sin romper referencias activas.)*

---

## 2. Normalización bajo `ISO/IEC/IEEE 15289`

Cuando exista documentación previa **fuera de `docs/`** (o dentro de `docs/` sin formato estándar ni índice):
1. **Léela completa** y crea una copia normalizada en `.md` dentro de su subcarpeta correspondiente en `docs/` (sin borrar los archivos fuente si forman parte de módulos o `openspec/`, salvo que el usuario pida moverlos).
2. **Reescribe y formatea cada documento en `docs/`** con la estructura estándar **ISO/IEC/IEEE 15289**:
   - **Metadatos de control:**
     - `ID`: identificador único (ej. `DOC-ARCH-001`)
     - `Tipo ISO 15289`: `Descripción` | `Especificación` | `Plan` | `Procedimiento` | `Reporte` | `Registro`
     - `Versión / Fecha`: versión actual y fecha de última actualización
     - `Audiencia / Propósito`: a quién va dirigido y qué resuelve
     - `Origen`: ruta relativa del documento/código fuente original (si aplica)
   - **Cuerpo estructurado:** Introducción/Alcance, Referencias, Contenido técnico verificado y Criterios/Notas operativas.
   - **Diagramas en `.md`:** Incluye bloques ```` ```mermaid ```` (`flowchart`, `sequenceDiagram`, `erDiagram`, `classDiagram`, `stateDiagram-v2`) siempre que ayuden a explicar arquitectura, flujos, estados o modelo de datos.

---

## 3. Indexación obligatoria por carpeta (`docs/**/README.md`)

**Todos los folders dentro de `docs/`** (sin excepción) deben estar **reescritos e indexados en su propio folder**:
1. **Índice por subcarpeta (`docs/<apartado>/README.md`):**
   - Describe el propósito del apartado.
   - Lista en tabla o lista estructurada **cada archivo `.md`** y subcarpeta dentro de ese directorio, con enlace relativo, `Tipo ISO 15289` y resumen de una línea.
   - Enlace de retorno al índice maestro (`../README.md`).
2. **Índice maestro (`docs/README.md`):**
   - Mapa general de la documentación del sistema.
   - Enlaces a cada apartado (`./01-architecture/README.md`, `./02-requirements/README.md`, etc.) y resumen de qué contiene cada uno.
   - Diagrama general de alto nivel del sistema en `mermaid` cuando aplique.

---

## 4. Vinculación en el `README.md` raíz del repositorio

Actualiza el archivo `README.md` en la raíz del repositorio/sistema (preservando su contenido existente):
- Agrega o actualiza una sección **`## Documentación del Sistema (`docs/`)`** con enlaces relativos directos a:
  - El índice maestro: `[Índice General de Documentación](docs/README.md)`
  - Cada índice de apartado: `[Arquitectura](docs/01-architecture/README.md)`, `[Requisitos](docs/02-requirements/README.md)`, etc.

---

## 5. Verificación final

Antes de entregar el resultado:
1. Comprueba que **ningún documento** en `docs/` quede huérfano (todo `.md` debe aparecer en el `README.md` de su carpeta).
2. Verifica que **todos los enlaces relativos** desde el `README.md` raíz, `docs/README.md` y cada `docs/<apartado>/README.md` apunten a archivos existentes.
3. Resume los documentos migrados/creados, los índices generados y los diagramas incluidos.
