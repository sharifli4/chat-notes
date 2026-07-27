# Chat Notes

Opt-in Cursor plugin that captures conversation notes with **MCP tools** and **gated hooks**.

Capture stays off until you call `notes_start`. Disable with `notes_stop`, or uninstall the plugin to remove tools and hooks entirely.

## Start chat notes

1. Install or enable the plugin, then reload Cursor.
2. Confirm the **chat-notes** MCP server is on in **Customize**.
3. In Agent chat, ask the agent to start notes, for example:
   - `Start chat notes`
   - `Enable chat notes for this conversation`
4. The agent should call the `notes_start` MCP tool.
5. Keep chatting normally. User prompts and assistant replies are appended under `~/.cursor/chat-notes/`.
6. When finished, say `Stop chat notes` (agent calls `notes_stop`).

Optional checks:

- `Show chat notes status` → `notes_status`
- `Read my chat notes` → `notes_read`
- `Clear chat notes` → `notes_clear`

To scope capture to one conversation, pass `conversation_id` to `notes_start`. Omit it to capture all chats into per-conversation files while enabled.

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
