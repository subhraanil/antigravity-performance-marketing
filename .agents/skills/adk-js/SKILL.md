---
name: adk-js
description: >-
  Build, test, evaluate, and deploy code-first TypeScript/JavaScript AI agents
  and multi-agent workflows using Google Agent Development Kit (@google/adk and
  @google/adk-devtools). Use when creating TypeScript agents, FunctionTools with
  Zod schemas, Sequential/Parallel/Loop orchestrations, MCP tool integrations,
  or deploying to Cloud Run.
---

# Google ADK JS (`@google/adk`)

Code-first TypeScript toolkit (`v2.7.0`) for building, testing, and deploying AI agents in Node.js (`>= 20.19`) or browser runtimes.

## Installation (Windows PowerShell)
Use `npm.cmd` / `npx.cmd` to avoid PowerShell `.ps1` execution policy blocks:
```powershell
npm.cmd install @google/adk
npm.cmd install -D @google/adk-devtools
```
Set authentication in `.env` next to the agent:
```env
GOOGLE_GENAI_API_KEY=your-api-key-here
```
*(Or for Vertex AI: `GOOGLE_GENAI_USE_VERTEXAI=1`, `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION` + `gcloud auth application-default login`.)*

## Core Agent Pattern (`agent.ts`)
```typescript
import { LlmAgent, GOOGLE_SEARCH } from '@google/adk';

export const rootAgent = new LlmAgent({
  name: 'search_assistant',
  description: 'An assistant that can search the web.',
  model: 'gemini-flash-latest',
  instruction: 'Answer user questions using Google Search when needed.',
  tools: [GOOGLE_SEARCH],
});
```

## CLI Commands (Always Name `@google/adk-devtools`)
> **Trap:** Never run bare `npx adk` if `@google/adk-devtools` isn't installed—it downloads an unrelated `adk` package from npm. Always invoke `@google/adk-devtools`:
```powershell
npx.cmd @google/adk-devtools create my-agent
npx.cmd @google/adk-devtools run agent.ts
npx.cmd @google/adk-devtools web
npx.cmd @google/adk-devtools deploy cloud_run
```

## References
- Official README & guides copied from `google/adk-js`: `references/README.md` and `references/`
