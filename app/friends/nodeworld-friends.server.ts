import { readNodeWorldApiUrl } from "../sessions/beta-access.server";

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export type Friend = { id: string; username: string; profileImageUrl: string | null };
type Pending = { id: string; person: Friend };

export type FriendsAction =
  | { kind: "send"; username: string }
  | { kind: "accept" | "reject" | "cancel" | "remove"; id: string };

export class NodeWorldFriendsError extends Error {
  constructor(public readonly status: number, public readonly waitlisted = false) {
    super("La réponse du service d’amitiés NodeWorld n’a pas confirmé l’opération.");
  }
}

export function friendUsername(username: FormDataEntryValue | null): string | null {
  const value = typeof username === "string" ? username.trim() : "";
  return value !== "" && value.length <= 40 ? value : null;
}

export function parseFriendsAction(form: FormData): FriendsAction | null {
  const kind = form.get("intent");
  if (kind === "send") {
    const username = friendUsername(form.get("username"));
    return username ? { kind, username } : null;
  }
  const id = form.get("id");
  if ((kind === "accept" || kind === "reject" || kind === "cancel" || kind === "remove") &&
      typeof id === "string" && uuid.test(id)) return { kind, id };
  return null;
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new NodeWorldFriendsError(502);
  return value as Record<string, unknown>;
}

function list(value: unknown, key: "friends" | "requests"): unknown[] {
  const values = object(value)[key];
  if (!Array.isArray(values)) throw new NodeWorldFriendsError(502);
  return values;
}

function imageUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function friend(value: unknown): Friend {
  const { id, username, profileImageUrl } = object(value);
  if (typeof id !== "string" || !uuid.test(id) || typeof username !== "string" || !username.trim()) {
    throw new NodeWorldFriendsError(502);
  }
  return { id, username, profileImageUrl: imageUrl(profileImageUrl) };
}

function pending(value: unknown, key: "requester" | "recipient"): Pending {
  const row = object(value);
  if (typeof row.id !== "string" || !uuid.test(row.id)) throw new NodeWorldFriendsError(502);
  return { id: row.id, person: friend(row[key]) };
}

export function nodeWorldFriends(api: URL, identityToken: string, fetcher: typeof fetch = fetch) {
  const base = readNodeWorldApiUrl(api.href);
  if (!base || !identityToken) throw new NodeWorldFriendsError(401);

  async function call(path: string, method: "GET" | "POST" | "DELETE", body?: unknown): Promise<unknown> {
    try {
      const response = await fetcher(new URL(path, base!), {
        method, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5_000),
        headers: {
          Accept: "application/json", Authorization: `Bearer ${identityToken}`,
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      if (!response.ok) {
        const denied = response.status === 403 ? await response.json().catch(() => null) as { error?: unknown } | null : null;
        throw new NodeWorldFriendsError(response.status, denied?.error === "Waitlist");
      }
      return await response.json();
    } catch (error) {
      if (error instanceof NodeWorldFriendsError) throw error;
      throw new NodeWorldFriendsError(502);
    }
  }

  async function listConfirmed() {
    return list(await call("friends", "GET"), "friends").map(friend);
  }

  return {
    listConfirmed,
    async read() {
      const [friends, received, sent] = await Promise.all([
        listConfirmed(), call("friends/requests", "GET"), call("friends/requests/sent", "GET"),
      ]);
      return {
        friends,
        received: list(received, "requests").map(row => pending(row, "requester")),
        sent: list(sent, "requests").map(row => pending(row, "recipient")),
      };
    },
    async mutate(action: FriendsAction): Promise<"sent" | "accepted" | "updated"> {
      if (action.kind === "send") {
        const response = object(await call("friends/request", "POST", { username: action.username }));
        if (response.accepted === true) return "accepted";
        pending(response.request, "recipient");
        return "sent";
      }
      if (!uuid.test(action.id)) throw new NodeWorldFriendsError(400);
      const path = "friends/request/" + action.id;
      const response = object(action.kind === "remove"
        ? await call("friends/" + action.id, "DELETE")
        : action.kind === "cancel"
          ? await call(path, "DELETE")
          : await call(path + "/" + action.kind, "POST"));
      if (response.success !== true) throw new NodeWorldFriendsError(502);
      return action.kind === "accept" ? "accepted" : "updated";
    },
  };
}
