import { appendNote } from "./lib.mjs";

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function roleFromEvent(eventName) {
  if (eventName === "beforeSubmitPrompt") return "user";
  if (eventName === "afterAgentResponse") return "assistant";
  return eventName || "unknown";
}

function extractText(payload) {
  if (typeof payload.prompt === "string") return payload.prompt;
  if (typeof payload.text === "string") return payload.text;
  return "";
}

const raw = await readStdin();
let payload = {};
try {
  payload = raw ? JSON.parse(raw) : {};
} catch {
  process.stdout.write("{}\n");
  process.exit(0);
}

const eventName = payload.hook_event_name || "";
const conversationId = payload.conversation_id || null;
const text = extractText(payload);

appendNote({
  conversationId,
  role: roleFromEvent(eventName),
  text,
});

if (eventName === "beforeSubmitPrompt") {
  process.stdout.write(JSON.stringify({ continue: true }) + "\n");
} else {
  process.stdout.write("{}\n");
}
process.exit(0);
