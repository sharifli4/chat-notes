#!/usr/bin/env bash
set -euo pipefail

ROOT="${CURSOR_PLUGIN_ROOT:-}"
if [[ -z "$ROOT" ]]; then
  ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
fi

exec node "$ROOT/mcp/capture.mjs"
