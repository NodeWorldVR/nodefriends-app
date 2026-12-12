import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import { readNodeWorldApiUrl } from "../sessions/beta-access.server";
import { nodeWorldPublicationIdentity } from "../publications/repository.server";
import { publicationId } from "../publications/audience";
import { composerState, confirmedMessage, parseHistory, parseInbox } from "./messenger";

export const messengerHeaders = {
  "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer",
};

export async function messengerSession(request: Request) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  return auth && viewer ? { auth, viewer } : null;
}

type Session = NonNullable<Awaited<ReturnType<typeof messengerSession>>>;
export class MessengerFailure extends Error {
  constructor(public readonly status: number, public readonly waitlisted = false) { super("Service Messenger indisponible."); }
}

export function messengerApi(base: URL, idToken: string, fetcher: typeof fetch = fetch) {
  const origin = readNodeWorldApiUrl(base.href);
  if (!origin) throw new MessengerFailure(503);
  async function call(path: string, post?: Record<string, unknown>): Promise<unknown> {
    let response: Response;
    try {
      response = await fetcher(new URL(path, origin!), {
        method: post === undefined ? "GET" : "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(7_000),
        headers: { Accept: "application/json", Authorization: `Bearer ${idToken}`, ...(post === undefined ? {} : { "Content-Type": "application/json" }) },
        ...(post === undefined ? {} : { body: JSON.stringify(post) }),
      });
    } catch { throw new MessengerFailure(502); }
    const result = await response.json().catch(() => null);
    if (!response.ok) throw new MessengerFailure(response.status, response.status === 403 && result?.error === "Waitlist");
    if (result === null) throw new MessengerFailure(502);
    return result;
  }

  return {
    async inbox(actor: string) {
      const [list, requests] = await Promise.all([call("chat"), call("chat/requests")]);
      const inbox = parseInbox(list, requests, actor);
      if (!inbox) throw new MessengerFailure(502);
      return inbox;
    },
    async history(actor: string, peer: string, before: string | null = null) {
      const params = new URLSearchParams({ limit: "50" });
      if (before && publicationId.test(before)) params.set("before", before);
      const data = await call(`chat/${peer}/messages?${params}`);
      const history = parseHistory(data, actor, peer);
      if (!history) throw new MessengerFailure(502);
      return history;
    },
    async send(actor: string, peer: string, body: string) {
      const response = await call(`chat/${peer}/messages`, { body });
      const confirmed = confirmedMessage(response, actor, peer);
      if (!confirmed) throw new MessengerFailure(502);
      return confirmed;
    },
    async answer(threadId: string, action: "accept" | "reject") {
      const result = await call(`chat/requests/${threadId}/${action}`, {}) as { success?: unknown };
      if (result?.success !== true) throw new MessengerFailure(502);
    },
  };
}

export function preflight(session: Session, peer: string, before?: string | null) {
  const client = messengerApi(session.auth.nodeWorldApi, session.viewer.idToken);
  return Promise.all([
    client.history(session.viewer.userId, peer, before),
    nodeWorldPublicationIdentity(session.auth.nodeWorldApi, session.viewer, peer),
  ]).then(([history, identity]) => {
    if (!history.thread && (identity.access === "blocked" || identity.access === "unverified")) throw new MessengerFailure(404);
    return { client, history, identity, state: composerState(history.thread, identity.access, session.viewer.userId) };
  });
}
