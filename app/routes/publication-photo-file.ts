import { closedProfiles } from "../closure/repository.server";
import { acceptsPublishedMime } from "../media/published-media.server";
import { mediaRange } from "../media/range";
import { configuredMediaStorage } from "../media/storage.server";
import { maxAttachments } from "../publications/media";
import { authorizedPublication, authorizedPublicationScope } from "../publications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-photo-file";

const headers = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};
const absent = () => new Response(null, { status: 404, headers });

export async function loader({ request, params }: Route.LoaderArgs) {
  const position = Number(params.position);
  if (!/^[1-9]\d?$/.test(params.position) || position > maxAttachments) return absent();
  try {
    const auth = configuredAuth() && getAuthRuntime();
    const viewer = auth ? await auth.readNodeWorldIdentity(request) : null;
    const permitted = await authorizedPublication(params.id, viewer, auth ? auth.nodeWorldApi : undefined);
    if (!permitted) return absent();
    const entry = await getNodeFriendsDb()?.nodeFriendsPublishedMedia.findFirst({
      where: {
        publicationId: permitted.id, position, hiddenByReportId: null,
        publication: authorizedPublicationScope(permitted, viewer),
      },
      select: { objectKey: true, mimeType: true, kind: true, sizeBytes: true },
    });
    if (!entry || !acceptsPublishedMime(entry.kind, entry.mimeType)) return absent();
    const storage = configuredMediaStorage();
    if (!storage) return absent();
    const support = entry.kind !== "PHOTO" && entry.sizeBytes !== null;
    const range = support ? mediaRange(request.headers.get("Range"), entry.sizeBytes!) : null;
    if (range === "invalid") return new Response(null, {
      status: 416, headers: { ...headers, "Accept-Ranges": "bytes", "Content-Range": "bytes */" + entry.sizeBytes },
    });
    const object = await storage.read(entry.objectKey, range ? `bytes=${range.start}-${range.end}` : undefined);
    if (!object) return absent();
    const stillAllowed = !(await closedProfiles([permitted.authorId])).size &&
      await getNodeFriendsDb()?.nodeFriendsPublishedMedia.findFirst({
        where: { publicationId: permitted.id, position, objectKey: entry.objectKey, hiddenByReportId: null,
          publication: authorizedPublicationScope(permitted, viewer) }, select: { position: true },
      });
    if (!stillAllowed) {
      await object.body.cancel();
      return absent();
    }
    const expectedRange = range ? `bytes ${range.start}-${range.end}/${entry.sizeBytes}` : undefined;
    if (range && (object.contentRange !== expectedRange || object.length !== range.end - range.start + 1)) {
      await object.body.cancel();
      return new Response(null, { status: 503, headers });
    }
    return new Response(object.body, {
      status: range ? 206 : 200,
      headers: {
        ...headers, "Content-Type": entry.mimeType,
        ...(support ? { "Accept-Ranges": "bytes" } : {}),
        ...(expectedRange ? { "Content-Range": expectedRange } : {}),
        ...(object.length === undefined ? {} : { "Content-Length": String(object.length) }),
      },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
