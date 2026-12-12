import { syncPublicProfileFromOwn } from "./public-profile.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { PublicationViewer } from "../publications/repository.server";
import { ownProfileView, parseMembershipDate, parseOwnIdentity } from "./own-profile";

export async function readOwnProfile(viewer: PublicationViewer, api: URL, fetcher: typeof fetch = fetch) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base NodeFriends indisponible.");
  const headers = { Authorization: "Bearer " + viewer.idToken, Accept: "application/json" };
  const lookup = (path: string) => fetcher(new URL(path, api), {
    headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5_000),
  }).then(response => response.ok ? response.json() as Promise<unknown> : null).catch(() => null);
  const [local, own, details] = await Promise.all([
    db.nodeFriendsProfileDetails.findUnique({
      where: { userId: viewer.userId }, select: { displayName: true, bio: true, city: true, interests: true, coverKey: true },
    }),
    lookup("profiles/me"),
    // /profiles/me ne projette pas createdAt. Ne jamais substituer une date NodeFriends.
    lookup("profiles/" + viewer.userId),
  ]);
  await syncPublicProfileFromOwn(viewer.userId, own, api).catch(() => {});
  return ownProfileView(viewer.userId, parseOwnIdentity(own, viewer.userId, api), local, parseMembershipDate(details, viewer.userId));
}
