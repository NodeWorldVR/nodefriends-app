import { publicationId as uuid, type ViewerAccess } from "../publications/audience";

export const messageMaxLength = 2000;
export type Person = { id: string; username: string };
export type Thread = { id: string; status: "PENDING" | "ACCEPTED" | "REJECTED"; requesterId: string };
export type Message = { id: string; body: string; sender: Person; createdAt: string };
export type Conversation = { id: string; user: Person; preview: string; lastMessageAt?: string; status: Thread["status"] };
export type Incoming = { id: string; user: Person; preview: string; status: "PENDING" };
export type History = { thread: Thread | null; messages: Message[]; hasMore: boolean };
export type ComposerState = "direct" | "request" | "waiting" | "incoming" | "readonly";

export function messageText(value: unknown) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > messageMaxLength) return null;
  return value.trim();
}

export function composerState(thread: Thread | null, relation: ViewerAccess, userId: string): ComposerState {
  if (relation === "blocked" || relation === "unverified" || relation === "guest" || relation === "author") return "readonly";
  if (thread?.status === "ACCEPTED") return "direct";
  if (thread?.status === "PENDING") return thread.requesterId === userId ? "waiting" : "incoming";
  if (relation === "friend") return "direct";
  if (thread?.status === "REJECTED") return "readonly";
  return "request";
}

function record(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function status(value: unknown): Thread["status"] | null {
  return value === "PENDING" || value === "ACCEPTED" || value === "REJECTED" ? value : null;
}

function id(value: unknown) {
  return typeof value === "string" && uuid.test(value) ? value.toLowerCase() : null;
}

function person(value: unknown): Person | null {
  const row = record(value);
  const target = id(row?.id);
  return target && typeof row?.username === "string" && row.username.trim() ? { id: target, username: row.username } : null;
}

function preview(value: unknown) {
  const row = record(value);
  if (!row) return "";
  return typeof row.body === "string" && row.body.trim() ? row.body
    : row.image ? "Image dans Messenger" : row.imageRemoved ? "Image supprimée" : "";
}

export function parseInbox(data: unknown, requests: unknown, actor: string): { conversations: Conversation[]; incoming: Incoming[] } | null {
  const conversationList = record(data)?.conversations;
  const incomingList = record(requests)?.requests;
  if (!Array.isArray(conversationList) || !Array.isArray(incomingList)) return null;
  const conversations = conversationList.flatMap(item => {
    const row = record(item);
    const threadId = id(row?.id);
    const user = person(row?.user);
    const state = status(row?.status);
    const date = record(row?.lastMessage)?.createdAt;
    const knownTime = typeof date === "string" && Number.isFinite(Date.parse(date)) ? date : undefined;
    return threadId && user && user.id !== actor && state
      ? [{ id: threadId, user, status: state, preview: preview(row?.lastMessage), ...(knownTime ? { lastMessageAt: knownTime } : {}) }] : [];
  });
  const incoming = incomingList.flatMap(item => {
    const row = record(item);
    const threadId = id(row?.id);
    const user = person(row?.requester);
    return threadId && user && user.id !== actor
      ? [{ id: threadId, user, status: "PENDING" as const, preview: typeof row?.preview === "string" ? row.preview : "" }] : [];
  });
  return { conversations, incoming };
}

export function parseMessage(value: unknown): Message | null {
  const row = record(value);
  const messageId = id(row?.id);
  const sender = person(row?.sender);
  if (!messageId || !sender || typeof row?.body !== "string" || typeof row.createdAt !== "string" ||
      !Number.isFinite(Date.parse(row.createdAt))) return null;
  return { id: messageId, body: row.body || preview(row), sender, createdAt: row.createdAt };
}

function parseThread(input: unknown, actor: string, peer: string): Thread | null {
  const row = record(input);
  const threadId = id(row?.id);
  const state = status(row?.status);
  const requester = id(row?.requesterId);
  const participants = Array.isArray(row?.participantIds) ? row.participantIds.map(id) : [];
  return threadId && state && requester && (requester === actor || requester === peer) &&
    participants.length === 2 && participants.includes(actor) && participants.includes(peer)
    ? { id: threadId, status: state, requesterId: requester } : null;
}

export function parseHistory(input: unknown, actor: string, peer: string): History | null {
  const row = record(input);
  if (!row || !Array.isArray(row.messages) || typeof row.hasMore !== "boolean") return null;
  const thread = row.thread === null ? null : parseThread(row.thread, actor, peer);
  if ((!thread && row.thread !== null) || (row.messages.length && !thread)) return null;
  const messages = [];
  for (const raw of row.messages) {
    const parsed = parseMessage(raw);
    if (!parsed || (parsed.sender.id !== actor && parsed.sender.id !== peer)) return null;
    messages.push(parsed);
  }
  return { thread, messages, hasMore: row.hasMore };
}

export function confirmedMessage(input: unknown, actor: string, peer: string) {
  const row = record(input);
  const result = parseMessage(row?.message);
  return result?.sender.id === actor && parseThread(row?.thread, actor, peer) ? result : null;
}

const refreshTypes = new Set(["ready", "dm.message", "dm.message.updated", "dm.message.deleted", "dm.thread.updated", "dm.thread.deleted", "account.suspended"]);
export function messengerRefreshSignal(message: unknown) {
  if (typeof message !== "string" || message.length > 200_000) return false;
  try {
    const type = record(JSON.parse(message))?.type;
    return typeof type === "string" && refreshTypes.has(type);
  } catch { return false; }
}
