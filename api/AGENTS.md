# Ecommerce Backend API

Express + TypeScript API with MongoDB, Mongoose, Zod, **better-auth**, Razorpay, BullMQ.

**Stack**: Express 5, TypeScript, MongoDB, Mongoose 9, Zod, better-auth, Razorpay, BullMQ (Redis), Nodemailer, Pino, AWS S3.

## MCP Servers

```json
{
  "mcpServers": {
    "fs-api": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./codebase/api/src"]
    },
    "mongodb": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-server-mongodb"],
      "env": { "MONGODB_URI": "${MONGODB_URI}" }
    },
    "redis": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-server-redis"],
      "env": { "REDIS_URL": "${REDIS_URL}" }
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
npm run dev          # tsx watch src/server.ts
npm run build        # tsc
npm run start        # node dist/server.js
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint
npm run format       # Prettier
```
