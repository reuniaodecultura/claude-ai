# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm install` — Install dependencies
- `npm test` — Run the Jest test suite
- `npm run test:watch` — Jest in watch mode
- `npm run test:coverage` — Run with coverage report (thresholds enforced)
- `npm run test:verbose` — Verbose Jest output
- `npm run mcp-server` — Start the stdio MCP server (`src/mcp-server.js`)
- `node generate-n8n-workflow.js` — Regenerate `n8n-workflow.json` from `src/dashboard.html`

### Running a single test

- By file: `npx jest src/utils/userValidator.test.js`
- By name: `npx jest -t "validateEmail"`

### Coverage thresholds (enforced, from `package.json`)

- branches 90, functions 95, lines 95, statements 95. Builds fail below these.

## Architecture

This repository contains **two independent subsystems** that happen to share a package:

### 1. User validation library + MCP server

- `src/utils/userValidator.js` is the single source of truth for all validation logic: `validateEmail`, `validatePasswordStrength`, `sanitizeInput`, `validateUsername`, `normalizeEmail`, `isCommonPassword`, and the composite `validateUserRegistration`. It is a pure CommonJS module with no I/O and throws `TypeError` for wrong argument types — callers rely on this behavior.
- `src/mcp-server.js` is a thin adapter: it imports every function from `userValidator.js` and exposes each as an MCP tool over stdio using `@modelcontextprotocol/sdk`. Each tool wraps the call in try/catch and returns `{ content: [...], isError? }`. When adding a validator function, it must be both exported from `userValidator.js` and registered as a `server.tool(...)` in `mcp-server.js` for the MCP surface to reflect it.
- `src/utils/userValidator.test.js` carries 150+ tests organized by function and scenario type (valid / invalid / errors / edge cases / security). It is the contract for the module and also exercises `validateUserRegistration` as an integration test across the other validators.

### 2. Dashboard served via n8n workflow

- `src/dashboard.html` is a single-file React app (React 18, Recharts, Babel Standalone — all via UMD CDN, no build step). It talks directly to Supabase for auth (`SUPABASE_URL` / `SUPABASE_KEY` hardcoded in the file) and enforces an `@reuniaodecultura.com` email allowlist on signup.
- `generate-n8n-workflow.js` reads `src/dashboard.html` at build time and emits `n8n-workflow.json`: a 3-node n8n workflow (Webhook → Code node that returns `{ html }` → Respond-to-Webhook that serves it as `text/html`). The HTML is embedded into the Code node via `JSON.stringify` — so **any change to `dashboard.html` requires re-running `node generate-n8n-workflow.js`** or the deployed workflow will serve stale HTML.
- `n8n-workflow.json` is generated output; do not hand-edit it.

### Things to keep in mind

- The `package.json` `main` field points at `src/utils/userValidator.js`, reflecting that the validator is the primary library surface.
- The MCP server expects Zod for tool schemas (`const { z } = require("zod")`) but Zod is not currently in `package.json` — be aware if `npm run mcp-server` fails with a missing-module error.
- `TEST_COVERAGE_STRATEGY.md` and `TESTING_PRIORITIES.md` are reference docs only; they describe general testing philosophy and are not specific to this codebase's architecture.
