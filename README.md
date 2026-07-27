# Chat Notes

Opt-in Cursor plugin that captures conversation notes with **MCP tools** and **gated hooks**.

Capture stays off until you call `notes_start`. Disable with `notes_stop`, or uninstall the plugin to remove tools and hooks entirely.

## Install

1. Install from the [Cursor Marketplace](https://cursor.com/marketplace) (after listing), **or**
2. Clone into `~/.cursor/plugins/local/chat-notes` and reload Cursor

## Tools

| Tool | Description |
| --- | --- |
| `notes_start` | Enable capture (optional `conversation_id`) |
| `notes_stop` | Disable capture |
| `notes_status` | Show enabled state and notes file path |
| `notes_read` | Read markdown notes (`limit`, `tail` optional) |
| `notes_clear` | Clear the notes file (does not disable capture) |

## How it works

1. Call `notes_start` (optionally with a `conversation_id`).
2. While enabled, hooks append user prompts (`beforeSubmitPrompt`) and assistant replies (`afterAgentResponse`) to markdown under `~/.cursor/chat-notes/`.
3. Call `notes_stop` to pause capture.

## Requirements

- Cursor with plugins + MCP support
- Node.js on `PATH`

## License

MIT
