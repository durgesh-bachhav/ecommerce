# Ecommerce Admin Dashboard

React + TypeScript admin web app for the ecommerce platform.

**Stack**: Vite, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, react-router-dom v7, Redux Toolkit, React Hook Form + Zod, axios, sonner, **better-auth** (React client with admin + RBAC plugins).

## MCP Servers

```json
{
  "mcpServers": {
    "fs-admin": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./codebase/admin/src"]
    },
    "better-auth": {
      "url": "https://mcp.better-auth.com/mcp"
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_TOKEN": "${GITHUB_TOKEN}" }
    }
  }
}
```

## Commands

```bash
npm run dev          # Start dev server
npm run build        # TypeScript check + Vite build
npm run lint         # ESLint
npm run format       # Prettier
npm run typecheck    # tsc --noEmit
```
