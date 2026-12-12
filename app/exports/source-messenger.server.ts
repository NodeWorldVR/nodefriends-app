import { readNodeWorldApiUrl } from "../sessions/beta-access.server";
import { publicationId as uuid } from "../publications/audience";

export type MessengerReason = "waitlist" | "unavailable" | "interrupted" | "session";
export class MessengerExportUnavailable extends Error {
  constructor(public readonly reason: MessengerReason) { super("Export Messenger indisponible."); }
}
export type ExportMessage = {
  id: string; conversationId: string; contact: string | null; direction: "sent" | "received";
  text: string; createdAt: string; hasImage: boolean;
};
function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function message(value: unknown): ExportMessage {
  const row = record(value);
  if (!row || typeof row.id !== "string" || !uuid.test(row.id) || typeof row.conversationId !== "string" ||
      !uuid.test(row.conversationId) || (row.contact !== null && typeof row.contact !== "string") ||
      (row.direction !== "sent" && row.direction !== "received") || typeof row.text !== "string" ||
      typeof row.createdAt !== "string" || !Number.isFinite(Date.parse(row.createdAt)) ||
      new Date(row.createdAt).toISOString() !== row.createdAt || typeof row.hasImage !== "boolean")
    throw new MessengerExportUnavailable("interrupted");
  return {
    id: row.id.toLowerCase(), conversationId: row.conversationId.toLowerCase(), contact: row.contact,
    direction: row.direction, text: row.text, createdAt: row.createdAt, hasImage: row.hasImage,
  };
}
const boundary = (row: ExportMessage) => row.createdAt + "~" + row.id;

export async function* exportBody(body: ReadableStream<Uint8Array>, signal: AbortSignal) {
  signal.throwIfAborted();
  const reader = body.getReader();
  const onAbort = () => { void reader.cancel(signal.reason).catch(() => {}); };
  signal.addEventListener("abort", onAbort, { once: true });
  try {
    while (true) {
      signal.throwIfAborted();
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      yield value;
    }
  } finally {
    signal.removeEventListener("abort", onAbort);
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export function messengerExportSource(base: URL, authorizedToken: () => Promise<string | null>, signal: AbortSignal, fetcher: typeof fetch = fetch) {
  const origin = readNodeWorldApiUrl(base.href);
  async function get(path: string, accept: string) {
    if (!origin) throw new MessengerExportUnavailable("unavailable");
    signal.throwIfAborted();
    const idToken = await authorizedToken().catch(() => null);
    signal.throwIfAborted();
    if (!idToken) throw new MessengerExportUnavailable("session");
    let response: Response;
    try {
      response = await fetcher(new URL(path, origin), {
        cache: "no-store", redirect: "error", signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
        headers: { Accept: accept, Authorization: `Bearer ${idToken}` },
      });
    } catch {
      signal.throwIfAborted();
      throw new MessengerExportUnavailable("unavailable");
    }
    if (!response.ok) {
      const detail = response.status === 403 ? await response.json().catch(() => null) : null;
      await response.body?.cancel().catch(() => {});
      signal.throwIfAborted();
      throw new MessengerExportUnavailable(detail?.error === "Waitlist" ? "waitlist" : "unavailable");
    }
    return response;
  }
  return {
    async *pages(): AsyncGenerator<ExportMessage[]> {
      let before: string | null = null;
      do {
        const response = await get("chat/account-export" + (before ? "?" + new URLSearchParams({ before }) : ""), "application/json");
        const page = record(await response.json().catch(() => null));
        signal.throwIfAborted();
        if (!page || !Array.isArray(page.messages) || page.messages.length > 100 || !(page.before === null || typeof page.before === "string"))
          throw new MessengerExportUnavailable("interrupted");
        const rows = page.messages.map(message);
        let previous: string | null = before;
        for (const row of rows) {
          const key = boundary(row);
          if (previous !== null && key >= previous) throw new MessengerExportUnavailable("interrupted");
          previous = key;
        }
        if (page.before !== null && (!rows.length || page.before !== previous))
          throw new MessengerExportUnavailable("interrupted");
        before = page.before;
        yield rows;
      } while (before !== null);
    },
    async photo(id: string) {
      if (!uuid.test(id)) throw new MessengerExportUnavailable("interrupted");
      const response = await get("chat/account-export/images/" + id, "image/jpeg, image/webp");
      const type = response.headers.get("content-type")?.split(";", 1)[0].trim();
      const extension = type === "image/jpeg" ? "jpg" : type === "image/webp" ? "webp" : null;
      if (!response.body || !extension) {
        await response.body?.cancel().catch(() => {});
        throw new MessengerExportUnavailable("interrupted");
      }
      const rawLength = response.headers.get("content-length");
      const length = rawLength !== null && /^\d+$/.test(rawLength) ? Number(rawLength) : undefined;
      const body = response.body;
      async function* bytes() {
        let size = 0;
        try {
          for await (const chunk of exportBody(body, signal)) {
            size += chunk.byteLength;
            if (length !== undefined && size > length) throw new MessengerExportUnavailable("interrupted");
            yield chunk;
          }
          if (size === 0 || (length !== undefined && length !== size)) throw new MessengerExportUnavailable("interrupted");
        } catch {
          signal.throwIfAborted();
          throw new MessengerExportUnavailable("interrupted");
        }
      }
      return { extension, bytes: bytes() };
    },
  };
}
