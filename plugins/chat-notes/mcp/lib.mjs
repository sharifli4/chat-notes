import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const NOTES_DIR =
  process.env.CHAT_NOTES_DIR || path.join(os.homedir(), ".cursor", "chat-notes");

const STATE_PATH = path.join(NOTES_DIR, "state.json");

export function ensureNotesDir() {
  fs.mkdirSync(NOTES_DIR, { recursive: true });
}

export function readState() {
  ensureNotesDir();
  if (!fs.existsSync(STATE_PATH)) {
    return { enabled: false, conversation_id: null, started_at: null };
  }
  try {
    return {
      enabled: false,
      conversation_id: null,
      started_at: null,
      ...JSON.parse(fs.readFileSync(STATE_PATH, "utf8")),
    };
  } catch {
    return { enabled: false, conversation_id: null, started_at: null };
  }
}

export function writeState(state) {
  ensureNotesDir();
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + "\n", "utf8");
  return state;
}

export function notesPath(conversationId) {
  const id = conversationId && String(conversationId).trim()
    ? String(conversationId).trim()
    : "default";
  const safe = id.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 180);
  return path.join(NOTES_DIR, `${safe}.md`);
}

export function isCaptureEnabled(conversationId) {
  const state = readState();
  if (!state.enabled) return false;
  if (!state.conversation_id) return true;
  if (!conversationId) return true;
  return state.conversation_id === conversationId;
}

export function startNotes(conversationId = null) {
  const state = writeState({
    enabled: true,
    conversation_id: conversationId || null,
    started_at: new Date().toISOString(),
  });
  const file = notesPath(state.conversation_id || "default");
  ensureNotesDir();
  if (!fs.existsSync(file)) {
    const header = [
      `# Chat notes`,
      ``,
      `- started: ${state.started_at}`,
      `- conversation_id: ${state.conversation_id || "(all / per-conversation files)"}`,
      ``,
      `---`,
      ``,
    ].join("\n");
    fs.writeFileSync(file, header, "utf8");
  }
  return { state, file };
}

export function stopNotes() {
  const prev = readState();
  const state = writeState({
    enabled: false,
    conversation_id: prev.conversation_id,
    started_at: prev.started_at,
    stopped_at: new Date().toISOString(),
  });
  return {
    state,
    file: notesPath(prev.conversation_id || "default"),
  };
}

export function statusNotes(conversationId = null) {
  const state = readState();
  const id = conversationId || state.conversation_id || "default";
  const file = notesPath(id);
  let line_count = 0;
  let exists = false;
  if (fs.existsSync(file)) {
    exists = true;
    line_count = fs.readFileSync(file, "utf8").split("\n").length;
  }
  return {
    enabled: Boolean(state.enabled),
    conversation_id: state.conversation_id,
    active_for_request: isCaptureEnabled(conversationId),
    started_at: state.started_at || null,
    stopped_at: state.stopped_at || null,
    notes_dir: NOTES_DIR,
    file,
    exists,
    line_count,
  };
}

export function readNotes({ conversationId = null, limit = null, tail = false } = {}) {
  const state = readState();
  const id = conversationId || state.conversation_id || "default";
  const file = notesPath(id);
  if (!fs.existsSync(file)) {
    return { file, content: "", exists: false };
  }
  let content = fs.readFileSync(file, "utf8");
  if (limit && Number(limit) > 0) {
    const lines = content.split("\n");
    content = (tail ? lines.slice(-Number(limit)) : lines.slice(0, Number(limit))).join("\n");
  }
  return { file, content, exists: true };
}

export function clearNotes(conversationId = null) {
  const state = readState();
  const id = conversationId || state.conversation_id || "default";
  const file = notesPath(id);
  ensureNotesDir();
  fs.writeFileSync(file, "", "utf8");
  return { file, cleared: true };
}

export function appendNote({ conversationId, role, text }) {
  if (!text || !String(text).trim()) {
    return { appended: false, reason: "empty" };
  }
  if (!isCaptureEnabled(conversationId)) {
    return { appended: false, reason: "disabled" };
  }

  const state = readState();
  const id = conversationId || state.conversation_id || "default";
  const file = notesPath(id);
  ensureNotesDir();

  if (!fs.existsSync(file)) {
    fs.writeFileSync(
      file,
      `# Chat notes\n\n- conversation_id: ${id}\n\n---\n\n`,
      "utf8",
    );
  }

  const stamp = new Date().toISOString();
  const body = String(text).replace(/\s+$/g, "");
  const block = `### ${role} (${stamp})\n\n${body}\n\n`;
  fs.appendFileSync(file, block, "utf8");
  return { appended: true, file, conversation_id: id };
}
