#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [[ -n "${CURSOR_PLUGIN_ROOT:-}" ]]; then
  ROOT="$CURSOR_PLUGIN_ROOT"
fi

exec node "$ROOT/mcp/server.mjs"
