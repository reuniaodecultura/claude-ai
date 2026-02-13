#!/usr/bin/env bash
set -euo pipefail

# =============================================================================
# MCP Setup Script — n8n + Claude Code
# =============================================================================
# This script bootstraps MCP (Model Context Protocol) servers for:
#   1. n8n  — workflow automation (requires N8N_BASE_URL and N8N_API_KEY)
#   2. claude-code — Claude Code MCP bridge (requires ANTHROPIC_API_KEY)
# =============================================================================

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

info()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

# ---------------------------------------------------------------------------
# 1. Pre-flight checks
# ---------------------------------------------------------------------------
info "Checking prerequisites..."

command -v node  >/dev/null 2>&1 || error "Node.js is required. Install from https://nodejs.org"
command -v npx   >/dev/null 2>&1 || error "npx is required (ships with npm >= 5.2)"

NODE_VERSION=$(node -v | sed 's/v//')
NODE_MAJOR=$(echo "$NODE_VERSION" | cut -d. -f1)
if [ "$NODE_MAJOR" -lt 18 ]; then
  error "Node.js >= 18 is required (found v${NODE_VERSION})"
fi

info "Node.js v${NODE_VERSION} — OK"

# ---------------------------------------------------------------------------
# 2. Install project dependencies
# ---------------------------------------------------------------------------
if [ ! -d "node_modules" ]; then
  info "Installing project dependencies..."
  npm install
else
  info "node_modules found — skipping npm install"
fi

# ---------------------------------------------------------------------------
# 3. Environment variable validation
# ---------------------------------------------------------------------------
MISSING_VARS=0

if [ -z "${N8N_API_KEY:-}" ]; then
  warn "N8N_API_KEY is not set. The n8n MCP server will not authenticate."
  warn "  Export it:  export N8N_API_KEY=\"your-api-key\""
  MISSING_VARS=1
fi

if [ -z "${ANTHROPIC_API_KEY:-}" ]; then
  warn "ANTHROPIC_API_KEY is not set. The Claude Code MCP server will not authenticate."
  warn "  Export it:  export ANTHROPIC_API_KEY=\"your-api-key\""
  MISSING_VARS=1
fi

N8N_BASE_URL="${N8N_BASE_URL:-http://localhost:5678}"
info "n8n base URL: ${N8N_BASE_URL}"

if [ "$MISSING_VARS" -eq 1 ]; then
  echo ""
  warn "Some environment variables are missing (see above)."
  warn "You can set them in a .env file or export them before running this script."
  echo ""
fi

# ---------------------------------------------------------------------------
# 4. Create .env.example if it doesn't exist
# ---------------------------------------------------------------------------
if [ ! -f ".env.example" ]; then
  info "Creating .env.example template..."
  cat > .env.example <<'ENVEOF'
# n8n MCP Server
N8N_BASE_URL=http://localhost:5678
N8N_API_KEY=your-n8n-api-key-here

# Claude Code MCP Server
ANTHROPIC_API_KEY=your-anthropic-api-key-here
ENVEOF
  info ".env.example created — copy to .env and fill in your keys"
fi

# ---------------------------------------------------------------------------
# 5. Validate MCP configuration
# ---------------------------------------------------------------------------
if [ ! -f ".mcp.json" ]; then
  error ".mcp.json not found. Ensure the MCP config file exists in the project root."
fi

info "MCP configuration (.mcp.json) found — validating..."
node -e "
  const fs = require('fs');
  try {
    const cfg = JSON.parse(fs.readFileSync('.mcp.json', 'utf8'));
    const servers = Object.keys(cfg.mcpServers || {});
    if (servers.length === 0) throw new Error('No MCP servers defined');
    console.log('  Configured servers: ' + servers.join(', '));
  } catch (e) {
    console.error('  Invalid .mcp.json: ' + e.message);
    process.exit(1);
  }
"

# ---------------------------------------------------------------------------
# 6. Pre-cache MCP packages
# ---------------------------------------------------------------------------
info "Pre-caching MCP server packages..."

npx -y @anthropic-ai/mcp-server-n8n --help >/dev/null 2>&1 && \
  info "  n8n MCP server package — cached" || \
  warn "  n8n MCP server package — could not pre-cache (will download on first use)"

npx -y @anthropic-ai/claude-code-mcp --help >/dev/null 2>&1 && \
  info "  Claude Code MCP server package — cached" || \
  warn "  Claude Code MCP server package — could not pre-cache (will download on first use)"

# ---------------------------------------------------------------------------
# 7. Done
# ---------------------------------------------------------------------------
echo ""
info "================================================"
info "  MCP setup complete!"
info "================================================"
echo ""
info "Configured MCP servers:"
info "  - n8n          → ${N8N_BASE_URL}"
info "  - claude-code  → Claude Code MCP bridge"
echo ""
info "Next steps:"
info "  1. Set your API keys (see .env.example)"
info "  2. Start n8n:  npx n8n start"
info "  3. Use Claude Code — MCP servers will connect automatically"
echo ""
