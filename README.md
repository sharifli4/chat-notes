# Chat Notes

Cursor Marketplace plugin repository based on the [Cursor plugin template](https://github.com/cursor/plugin-template).

## Plugins

- **chat-notes**: Opt-in conversation note capture via MCP tools and gated hooks

## Getting started

1. Review `.cursor-plugin/marketplace.json`
2. Customize `plugins/chat-notes/.cursor-plugin/plugin.json`
3. Validate:

```bash
node scripts/validate-template.mjs
```

## Local install

Symlink the plugin folder into Cursor local plugins:

```bash
ln -s "$(pwd)/plugins/chat-notes" ~/.cursor/plugins/local/chat-notes
```

Then reload Cursor.

## Start chat notes

1. Enable the **chat-notes** MCP server in **Customize**, then reload if needed.
2. In Agent chat, say `Start chat notes` (agent calls `notes_start`).
3. Continue the conversation; notes append under `~/.cursor/chat-notes/`.
4. Say `Stop chat notes` when done (agent calls `notes_stop`).

See [`plugins/chat-notes/README.md`](plugins/chat-notes/README.md) for full tool usage.

## Submission

1. Ensure `node scripts/validate-template.mjs` passes
2. Submit `https://github.com/sharifli4/chat-notes` at [cursor.com/marketplace/publish](https://cursor.com/marketplace/publish)
