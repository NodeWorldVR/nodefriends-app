import { getNodeFriendsDb } from "../sessions/prisma.server";
import { canReadPersonalPublication, publicationId, type ViewerAccess } from "./audience";

export type PublicationViewer = { userId: string; idToken: string };
export const genericAuthor = "Membre NodeFriends";

type PublicIdentity = { access: ViewerAccess; label: string };
export async function nodeWorldPublicationIdentity(
  api: URL, viewer: PublicationViewer, authorId: string, fetcher: typeof fetch = fetch,
): Promise<PublicIdentity> {
  const self = viewer.userId === authorId;
  const unavailable: PublicIdentity = { access: self ? "author" : "unverified", label: genericAuthor };
  try {
    const response = await fetcher(new URL(self ? "profiles/me" : "profiles/" + authorId, api), {
      headers: { Authorization: `Bearer ${viewer.idToken}`, Accept: "application/json" },
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return unavailable; // includes block from the author, as a generic 404
    const { user, relation } = await response.json() as { user?: { id?: unknown; username?: unknown }; relation?: unknown };
    if (user?.id !== authorId) return unavailable;
    const label = typeof user.username === "string" && user.username.trim() ? user.username : genericAuthor;
    if (self) return { access: "author", label };
    switch (relation) {
      case "blocked": return { access: "blocked", label: genericAuthor };
      case "friends": return { access: "friend", label };
      case "none":
      case "requestSent":
      case "requestReceived":
        return { access: "other", label };
      default: return unavailable;
    }
  } catch {
    return unavailable;
  }
}

export async function authorizedPublication(id: string, viewer: PublicationViewer | null, api?: URL) {
  if (!publicationId.test(id)) return null;
  const db = getNodeFriendsDb();
  if (!db) return null;
  const metadata = await db.nodeFriendsPublication.findUnique({
    where: { id }, select: { id: true, audience: true, authorId: true, commentPolicy: true },
  });
  if (!metadata) return null;
  const identity = !viewer
    ? { access: "guest" as const, label: genericAuthor }
    : api ? await nodeWorldPublicationIdentity(api, viewer, metadata.authorId)
    : { access: "unverified" as const, label: genericAuthor };
  return canReadPersonalPublication(metadata.audience, identity.access) ? { ...metadata, author: identity.label, access: identity.access } : null;
}

export async function readPersonalPublication(id: string, viewer: PublicationViewer | null, api?: URL) {
  const allowed = await authorizedPublication(id, viewer, api);
  if (!allowed) return null;
  const post = await getNodeFriendsDb()!.nodeFriendsPublication.findFirst({
    where: { id: allowed.id, authorId: allowed.authorId, audience: allowed.audience },
    select: { body: true, audience: true, createdAt: true, commentPolicy: true, publishedMedia: { orderBy: { position: "asc" }, select: { position: true, kind: true } } },
  });
  return post ? { ...post, author: allowed.author, access: allowed.access } : null;
}
