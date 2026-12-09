import { configuredMediaStorage } from "../media/storage.server";
import { publicationId as uuid } from "../publications/audience";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/account-export-download";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const absent = () => new Response("Archive indisponible.", { status: 404, headers: privateHeaders });

export async function loader({ request, params }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!viewer || !uuid.test(params.id)) return absent();
  const db = getNodeFriendsDb()!;
  const where = { id: params.id, userId: viewer.userId, state: "READY" as const, expiresAt: { gt: new Date() } };
  const row = await db.nodeFriendsExport.findFirst({ where, select: { objectKey: true } });
  if (!row?.objectKey || !row.objectKey.startsWith("nodefriends/export/" + params.id + "/")) return absent();
  const store = configuredMediaStorage();
  if (!store) return absent();
  const file = await store.read(row.objectKey, undefined, request.signal).catch(() => null);
  if (!file) return absent();
  const allowed = await auth.readNodeWorldIdentity(request);
  if (!allowed || allowed.userId !== viewer.userId ||
      !await db.nodeFriendsExport.findFirst({ where: { ...where, expiresAt: { gt: new Date() }, objectKey: row.objectKey }, select: { id: true } })) {
    await file.body.cancel().catch(() => {});
    return absent();
  }
  return new Response(file.body, { headers: {
    ...privateHeaders, "Content-Type": "application/zip", "Content-Disposition": 'attachment; filename="nodefriends-donnees.zip"',
    ...(file.length !== undefined ? { "Content-Length": String(file.length) } : {}),
  } });
}
