import { isPhotoMime } from "../media/published-photo.server";
import { configuredMediaStorage } from "../media/storage.server";
import { authorizedPublication } from "../publications/repository.server";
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
  if (!/^(?:[1-9]|10)$/.test(params.position)) return absent();
  try {
    const auth = configuredAuth() && getAuthRuntime();
    const viewer = auth ? await auth.readNodeWorldIdentity(request) : null;
    const permitted = await authorizedPublication(params.id, viewer, auth ? auth.nodeWorldApi : undefined);
    if (!permitted) return absent();
    const photo = await getNodeFriendsDb()?.nodeFriendsPublishedPhoto.findFirst({
      where: {
        publicationId: permitted.id, position: Number(params.position),
        publication: { audience: permitted.audience, authorId: permitted.authorId },
      },
      select: { objectKey: true, mimeType: true },
    });
    if (!photo || !isPhotoMime(photo.mimeType)) return absent();
    const storage = configuredMediaStorage();
    if (!storage) return absent();
    const object = await storage.read(photo.objectKey);
    if (!object) return absent();
    return new Response(object.body, {
      headers: { ...headers, "Content-Type": photo.mimeType, ...(object.length === undefined ? {} : { "Content-Length": String(object.length) }) },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
