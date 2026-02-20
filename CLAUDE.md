# CLAUDE.md

## Project Overview

Testing strategy demonstration project with a fully-tested user validation module and an MCP server that exposes the validators as tools for Claude integration.

## Tech Stack

- **Runtime:** Node.js (JavaScript)
- **Testing:** Jest 29
- **MCP Integration:** @modelcontextprotocol/sdk

## Commands

```bash
npm install              # Install dependencies
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Run tests with coverage report
npm run test:verbose     # Run tests with verbose output
npm run mcp-server       # Start the MCP server
```

## Project Structure

```
src/
├── mcp-server.js              # MCP server exposing validators as tools (stdio transport)
└── utils/
    ├── userValidator.js        # Core validation module (7 exported functions)
    └── userValidator.test.js   # Test suite (150+ test cases)
```

### Key Files

- `src/utils/userValidator.js` — Main entry point (`package.json#main`). Exports: `validateEmail`, `validatePasswordStrength`, `sanitizeInput`, `validateUsername`, `normalizeEmail`, `isCommonPassword`, `validateUserRegistration`.
- `src/mcp-server.js` — MCP server that wraps 6 of the validator functions as tools with Zod schema validation.
- `TESTING_PRIORITIES.md` / `TEST_COVERAGE_STRATEGY.md` — Testing strategy documentation.

## Testing

- Tests live alongside source files (`*.test.js`).
- Test match patterns: `**/__tests__/**/*.js`, `**/?(*.)+(spec|test).js`
- Coverage thresholds enforced in `package.json`:
  - Lines: 95%, Functions: 95%, Branches: 90%, Statements: 95%
- Always run `npm test` after modifying `userValidator.js` to ensure no regressions.

## Code Conventions

- All validator functions perform type checking on inputs and throw `TypeError` for non-string arguments.
- Functions return structured objects (e.g., `{ isValid, errors }` or `{ isValid, strength, errors }`), not bare booleans.
- Security-sensitive code (XSS sanitization, password validation) must have corresponding security-focused tests.
- No lint or format tooling is configured; follow existing code style.
