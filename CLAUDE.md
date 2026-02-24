# CLAUDE.md

## Project Overview

A Node.js project providing user validation utilities (email, password, username, input sanitization) with a comprehensive Jest test suite (150+ tests) and an MCP server exposing validation tools.

## Commands

- `npm test` — Run all tests
- `npm run test:watch` — Run tests in watch mode
- `npm run test:coverage` — Run tests with coverage report
- `npm run test:verbose` — Run tests with verbose output
- `npm run mcp-server` — Start the MCP server (`node src/mcp-server.js`)

## Project Structure

```
src/
  utils/
    userValidator.js        # Core validation module (7 exported functions)
    userValidator.test.js   # Jest test suite (150+ tests)
  mcp-server.js             # MCP server exposing validator functions as tools
  dashboard.html            # Dashboard UI
generate-n8n-workflow.js    # n8n workflow generator
```

## Code Style and Conventions

- CommonJS modules (`require`/`module.exports`)
- JSDoc comments on all exported functions
- Functions throw `TypeError` for invalid argument types
- Validation functions return structured result objects (`{ isValid, reasons/message/errors }`)

## Testing

- Framework: Jest 29
- Test location: co-located with source (`*.test.js`)
- Test pattern: `**/?(*.)+(spec|test).js` and `**/__tests__/**/*.js`
- Coverage thresholds enforced in `package.json`:
  - Branches: 90%
  - Functions: 95%
  - Lines: 95%
  - Statements: 95%
- Always run `npm test` to verify changes pass before committing

## Dependencies

- **Runtime:** `@modelcontextprotocol/sdk` (MCP server)
- **Dev:** `jest` (testing)
