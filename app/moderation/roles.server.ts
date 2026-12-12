import { readNodeWorldApiUrl } from "../sessions/beta-access.server";
import type { PrismaClient } from "../generated/prisma/client";

type RolesDb = Pick<PrismaClient, "nodeFriendsModerator">;
type Identity = { userId: string; idToken: string };

export function moderatorId(input: FormDataEntryValue | null) {
  const value = typeof input === "string" ? input.trim() : "";
  return /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value) ? value.toLowerCase() : null;
}

export async function nodeWorldAdmin(api: URL, idToken: string, fetcher: typeof fetch = fetch) {
  const base = readNodeWorldApiUrl(api.href);
  if (!base || !idToken) return false;
  try {
    const response = await fetcher(new URL("auth/session", base), {
      method: "GET", headers: { Accept: "application/json", Authorization: `Bearer ${idToken}` },
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return false;
    const state: unknown = await response.json();
    return Boolean(state && typeof state === "object" && "isAdmin" in state && state.isAdmin === true);
  } catch {
    return false;
  }
}

// A group role never participates in platform authorization. A local grant cannot manage grants.
export async function platformModerationRole(db: RolesDb, api: URL, viewer: Identity, fetcher: typeof fetch = fetch) {
  if (await nodeWorldAdmin(api, viewer.idToken, fetcher)) return "nodeworld-admin";
  const local = await db.nodeFriendsModerator.findUnique({
    where: { userId: viewer.userId }, select: { userId: true },
  });
  return local ? "nodefriends-moderator" : null;
}

export function changeLocalModerator(db: RolesDb, intent: "grant" | "revoke", userId: string) {
  if (intent === "grant") {
    return db.nodeFriendsModerator.createMany({ data: { userId }, skipDuplicates: true });
  }
  return db.nodeFriendsModerator.deleteMany({ where: { userId } });
}
