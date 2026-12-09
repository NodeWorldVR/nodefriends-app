import { findLibraryMedia, librarySession } from "../media/library.server";
import { configuredMediaStorage } from "../media/storage.server";
import type { Route } from "./+types/media-library-file";

const headers = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};
const absent = () => new Response(null, { status: 404, headers });
const photoMimes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function loader({ request, params }: Route.LoaderArgs) {
  try {
    const session = await librarySession(request);
    if (!session) return absent();
    const media = await findLibraryMedia(session.ownerId, params.id);
    if (!media || !photoMimes.has(media.mimeType)) return absent();
    const storage = configuredMediaStorage();
    if (!storage) return absent();
    const object = await storage.read(media.objectKey);
    if (!object) return absent();
    return new Response(object.body, {
      headers: { ...headers, "Content-Type": media.mimeType, ...(object.length === undefined ? {} : { "Content-Length": String(object.length) }) },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
