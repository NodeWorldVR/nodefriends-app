import { profileCoverKey } from "../profiles/own-profile";
import { configuredMediaStorage } from "../media/storage.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/own-profile-cover";

const headers = {
  "Cache-Control": "private, no-store", "Content-Type": "image/webp",
  "Cross-Origin-Resource-Policy": "same-origin", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow",
};
const absent = () => new Response(null, { status: 404, headers });
export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!auth || !viewer) return absent();
  const db = getNodeFriendsDb()!;
  const record = await db.nodeFriendsProfileDetails.findUnique({ where: { userId: viewer.userId }, select: { coverKey: true } });
  const key = profileCoverKey(viewer.userId, record?.coverKey);
  const storage = configuredMediaStorage();
  if (!key || !storage) return absent();
  const file = await storage.read(key, undefined, request.signal).catch(() => null);
  if (!file) return absent();
  const current = await auth.readNodeWorldIdentity(request).catch(() => null);
  const unchanged = current?.userId === viewer.userId && Boolean(await db.nodeFriendsProfileDetails.findFirst({
    where: { userId: viewer.userId, coverKey: key }, select: { userId: true },
  }));
  if (!unchanged) { await file.body.cancel().catch(() => {}); return absent(); }
  return new Response(file.body, { headers });
}
