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

## Submission

1. Ensure `node scripts/validate-template.mjs` passes
2. Submit `https://github.com/sharifli4/chat-notes` at [cursor.com/marketplace/publish](https://cursor.com/marketplace/publish)
