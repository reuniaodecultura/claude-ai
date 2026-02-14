#!/usr/bin/env node

const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");
const {
  validateEmail,
  validatePasswordStrength,
  sanitizeInput,
  validateUsername,
  normalizeEmail,
  isCommonPassword,
  validateUserRegistration,
} = require("./utils/userValidator");

const server = new McpServer({
  name: "user-validator",
  version: "1.0.0",
});

server.tool(
  "validate_email",
  "Validates an email address format (RFC 5322 simplified)",
  { email: z.string().describe("The email address to validate") },
  async ({ email }) => {
    try {
      const isValid = validateEmail(email);
      return { content: [{ type: "text", text: JSON.stringify({ isValid }) }] };
    } catch (error) {
      return { content: [{ type: "text", text: JSON.stringify({ error: error.message }) }], isError: true };
    }
  }
);

server.tool(
  "validate_password_strength",
  "Checks password strength against security requirements (length, uppercase, lowercase, numbers, special characters)",
  { password: z.string().describe("The password to validate") },
  async ({ password }) => {
    try {
      const result = validatePasswordStrength(password);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    } catch (error) {
      return { content: [{ type: "text", text: JSON.stringify({ error: error.message }) }], isError: true };
    }
  }
);

server.tool(
  "sanitize_input",
  "Sanitizes user input to prevent XSS attacks by encoding HTML entities",
  { input: z.string().describe("The input string to sanitize") },
  async ({ input }) => {
    try {
      const sanitized = sanitizeInput(input);
      return { content: [{ type: "text", text: JSON.stringify({ sanitized }) }] };
    } catch (error) {
      return { content: [{ type: "text", text: JSON.stringify({ error: error.message }) }], isError: true };
    }
  }
);

server.tool(
  "validate_username",
  "Validates username format (3-30 chars, starts with letter, alphanumeric with underscores/hyphens)",
  { username: z.string().describe("The username to validate") },
  async ({ username }) => {
    try {
      const result = validateUsername(username);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    } catch (error) {
      return { content: [{ type: "text", text: JSON.stringify({ error: error.message }) }], isError: true };
    }
  }
);

server.tool(
  "normalize_email",
  "Normalizes an email address (trim and lowercase) for consistent storage",
  { email: z.string().describe("The email address to normalize") },
  async ({ email }) => {
    try {
      const normalized = normalizeEmail(email);
      return { content: [{ type: "text", text: JSON.stringify({ normalized }) }] };
    } catch (error) {
      return { content: [{ type: "text", text: JSON.stringify({ error: error.message }) }], isError: true };
    }
  }
);

server.tool(
  "check_common_password",
  "Checks if a password is in a list of commonly compromised passwords",
  { password: z.string().describe("The password to check") },
  async ({ password }) => {
    try {
      const isCommon = isCommonPassword(password);
      return { content: [{ type: "text", text: JSON.stringify({ isCommon }) }] };
    } catch (error) {
      return { content: [{ type: "text", text: JSON.stringify({ error: error.message }) }], isError: true };
    }
  }
);

server.tool(
  "validate_user_registration",
  "Validates a complete user registration (username, email, and password)",
  {
    username: z.string().describe("The username"),
    email: z.string().describe("The email address"),
    password: z.string().describe("The password"),
  },
  async ({ username, email, password }) => {
    const result = validateUserRegistration({ username, email, password });
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
