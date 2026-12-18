# Conexión al servidor MCP `nous-brain`

Todas las skills de esta carpeta consultan el servidor MCP **`nous-brain`** (`brain_search`, `brain_get_doc`, `brain_list_areas`).

> **Seguridad:** Nunca subas tu token real a Git ni lo escribas en archivos de skills. Usa la variable o reemplaza `<NOUS_BRAIN_TOKEN>` únicamente en tu archivo de configuración local.

---

## 1. Cursor (`~/.cursor/mcp.json`)

Agrega o fusiona dentro de `mcpServers`:

```json
{
  "mcpServers": {
    "nous-brain": {
      "url": "http://lr-syria.tun.ply.gg:57705/mcp",
      "headers": {
        "Authorization": "Bearer <NOUS_BRAIN_TOKEN>"
      }
    }
  }
}
```

---

## 2. Antigravity (`~/.gemini/config/mcp_config.json`)

Agrega o fusiona dentro de `mcpServers`:

```json
{
  "mcpServers": {
    "nous-brain": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "http://lr-syria.tun.ply.gg:57705/mcp",
        "--allow-http",
        "--header",
        "Authorization:Bearer <NOUS_BRAIN_TOKEN>"
      ]
    }
  }
}
```

---

## 3. Verificación rápida

Una vez configurado, verifica que el agente pueda ejecutar `brain_list_areas` y ver las 18 áreas indexadas (`odoo19`, `odoo20`, `odoo-19-code`, `odoo-20-code`, `Angular22`, `React19`, `Typescript7`, `NodeJS26`, `Python314`, `PostgresSQL19`, `n8n`, `whatsapp2026`, `websec-owasp`, `webperf-2026`, `engineering-standards`, `db`, `dotnet`, `ejemplo_estilo`).
