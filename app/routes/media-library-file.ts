import { mediaRange } from "../media/range";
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
const audioVideo = new Set(["audio/mpeg", "audio/mp4", "video/mp4"]);
const photoMimes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function loader({ request, params }: Route.LoaderArgs) {
  try {
    const session = await librarySession(request);
    if (!session) return absent();
    const media = await findLibraryMedia(session.ownerId, params.id);
    if (!media || (!photoMimes.has(media.mimeType) && !audioVideo.has(media.mimeType))) return absent();
    const storage = configuredMediaStorage();
    if (!storage) return absent();
    const supportsRange = audioVideo.has(media.mimeType);
    const range = supportsRange ? mediaRange(request.headers.get("Range"), media.sizeBytes) : null;
    if (range === "invalid") return new Response(null, {
      status: 416, headers: { ...headers, "Accept-Ranges": "bytes", "Content-Range": "bytes */" + media.sizeBytes },
    });
    const object = await storage.read(media.objectKey, range ? `bytes=${range.start}-${range.end}` : undefined);
    if (!object) return absent();
    const expectedRange = range ? `bytes ${range.start}-${range.end}/${media.sizeBytes}` : undefined;
    if (range && (object.contentRange !== expectedRange || object.length !== range.end - range.start + 1)) {
      await object.body.cancel();
      return new Response(null, { status: 503, headers });
    }
    return new Response(object.body, {
      status: range ? 206 : 200,
      headers: {
        ...headers, "Content-Type": media.mimeType,
        ...(supportsRange ? { "Accept-Ranges": "bytes" } : {}),
        ...(expectedRange ? { "Content-Range": expectedRange } : {}),
        ...(object.length === undefined ? {} : { "Content-Length": String(object.length) }),
      },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
