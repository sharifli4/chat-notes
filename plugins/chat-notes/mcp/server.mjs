#!/usr/bin/env node
import readline from "node:readline";
import {
  startNotes,
  stopNotes,
  statusNotes,
  readNotes,
  clearNotes,
} from "./lib.mjs";

const TOOLS = [
  {
    name: "notes_start",
    description:
      "Enable opt-in chat note capture. Hooks append user/assistant turns only while enabled. Pass conversation_id to scope capture to one chat; omit to capture all chats into per-conversation files.",
    inputSchema: {
      type: "object",
      properties: {
        conversation_id: {
          type: "string",
          description: "Optional Cursor conversation_id to scope capture",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "notes_stop",
    description:
      "Disable chat note capture. Hooks become no-ops until notes_start is called again.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "notes_status",
    description:
      "Report whether chat note capture is enabled and where notes are stored.",
    inputSchema: {
      type: "object",
      properties: {
        conversation_id: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "notes_read",
    description: "Read the current markdown notes for a conversation.",
    inputSchema: {
      type: "object",
      properties: {
        conversation_id: { type: "string" },
        limit: {
          type: "integer",
          minimum: 1,
          description: "Max lines to return",
        },
        tail: {
          type: "boolean",
          description: "If true with limit, return the last N lines",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "notes_clear",
    description:
      "Clear notes for the active or specified conversation (does not disable capture).",
    inputSchema: {
      type: "object",
      properties: {
        conversation_id: { type: "string" },
      },
      additionalProperties: false,
    },
  },
];

function textResult(payload) {
  return {
    content: [
      {
        type: "text",
        text: typeof payload === "string" ? payload : JSON.stringify(payload, null, 2),
      },
    ],
  };
}

async function callTool(name, args = {}) {
  switch (name) {
    case "notes_start":
      return textResult({
        ok: true,
        message: "Chat notes capture enabled",
        ...startNotes(args.conversation_id || null),
      });
    case "notes_stop":
      return textResult({
        ok: true,
        message: "Chat notes capture disabled",
        ...stopNotes(),
      });
    case "notes_status":
      return textResult(statusNotes(args.conversation_id || null));
    case "notes_read":
      return textResult(
        readNotes({
          conversationId: args.conversation_id || null,
          limit: args.limit ?? null,
          tail: Boolean(args.tail),
        }),
      );
    case "notes_clear":
      return textResult(clearNotes(args.conversation_id || null));
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(message) {
  process.stdout.write(JSON.stringify(message) + "\n");
}

function respond(id, result) {
  send({ jsonrpc: "2.0", id, result });
}

function respondError(id, code, message) {
  send({ jsonrpc: "2.0", id, error: { code, message } });
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return;

  const { id, method, params } = msg;

  if (method === undefined) return;

  try {
    switch (method) {
      case "initialize":
        respond(id, {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "chat-notes", version: "1.0.0" },
        });
        return;
      case "notifications/initialized":
      case "notifications/cancelled":
        return;
      case "ping":
        respond(id, {});
        return;
      case "tools/list":
        respond(id, { tools: TOOLS });
        return;
      case "tools/call": {
        const name = params?.name;
        const args = params?.arguments || {};
        const result = await callTool(name, args);
        respond(id, result);
        return;
      }
      default:
        if (id !== undefined) {
          respondError(id, -32601, `Method not found: ${method}`);
        }
    }
  } catch (error) {
    if (id !== undefined) {
      respondError(id, -32000, error instanceof Error ? error.message : String(error));
    }
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch {
    return;
  }
  void handleMessage(msg);
});
