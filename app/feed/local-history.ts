/** Per-account history on this device, not sent to any server. */
export const historyRetentionMs = 30 * 24 * 60 * 60 * 1000;
export const minimumViewedContent = 10;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export type ViewedContent = { id: string; viewedAt: number; topics: string[] };
type HistoryStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function localHistoryKey(account: string) {
  return uuid.test(account) ? `nodefriends:feed:history:v1:${account.toLowerCase()}` : null;
}

function cleanTopics(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.flatMap(topic => typeof topic === "string" && topic.trim() ? [topic.trim()] : []))];
}

export function pruneHistory(raw: unknown, now: number): ViewedContent[] {
  if (!Array.isArray(raw) || !Number.isFinite(now)) return [];
  const unique = new Map<string, ViewedContent>();
  for (const candidate of raw) {
    if (!candidate || typeof candidate !== "object") continue;
    const { id, viewedAt, topics } = candidate as Record<string, unknown>;
    if (typeof id !== "string" || !uuid.test(id) || typeof viewedAt !== "number" ||
      !Number.isFinite(viewedAt) || viewedAt <= now - historyRetentionMs || viewedAt > now) continue;
    const key = id.toLowerCase();
    if ((unique.get(key)?.viewedAt ?? -Infinity) < viewedAt) unique.set(key, { id: key, viewedAt, topics: cleanTopics(topics) });
  }
  return [...unique.values()].sort((a, b) => b.viewedAt - a.viewedAt);
}

export function readLocalHistory(storage: HistoryStorage, account: string, now: number): ViewedContent[] {
  const key = localHistoryKey(account);
  if (!key) return [];
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const retained = pruneHistory(JSON.parse(raw), now);
    if (!retained.length) storage.removeItem(key);
    else if (raw !== JSON.stringify(retained)) {
      try { storage.setItem(key, JSON.stringify(retained)); } catch { /* Storage may be full. */ }
    }
    return retained;
  } catch { return []; }
}

/** Record only an already-authorized view and only after the history choice permits it. */
export function storeViewedContent(storage: HistoryStorage, account: string, view: ViewedContent, now: number) {
  const key = localHistoryKey(account);
  if (!key) return false;
  const next = pruneHistory([view, ...readLocalHistory(storage, account, now)], now);
  try { storage.setItem(key, JSON.stringify(next)); return true; } catch { return false; }
}

export function clearLocalHistory(storage: HistoryStorage, account: string) {
  const key = localHistoryKey(account);
  if (!key) return false;
  try { storage.removeItem(key); return true; } catch { return false; }
}

export function enoughViewedContent(raw: unknown, now: number) {
  return pruneHistory(raw, now).length >= minimumViewedContent;
}
