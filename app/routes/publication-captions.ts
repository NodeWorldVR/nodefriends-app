import { closedProfiles } from "../closure/repository.server";
import { captionLanguage, storedTracks } from "../publications/alternatives";
import { publicationId } from "../publications/audience";
import { maxAttachments } from "../publications/media";
import { authorizedPublication, authorizedPublicationScope } from "../publications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-captions";

const headers = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};
const absent = () => new Response(null, { status: 404, headers });

export async function loader({ request, params }: Route.LoaderArgs) {
  const language = captionLanguage(params.language);
  const position = Number(params.position);
  if (!language || language !== params.language || !/^[1-9]\d?$/.test(params.position) || position > maxAttachments ||
      !publicationId.test(params.media)) return absent();
  try {
    const auth = configuredAuth() && getAuthRuntime();
    const viewer = auth ? await auth.readNodeWorldIdentity(request) : null;
    const permitted = await authorizedPublication(params.id, viewer, auth ? auth.nodeWorldApi : undefined);
    if (!permitted) return absent();
    const media = await getNodeFriendsDb()?.nodeFriendsPublishedMedia.findFirst({
      where: { publicationId: permitted.id, position, mediaId: params.media, hiddenByReportId: null,
        kind: { in: ["VIDEO", "SHORT"] }, captionLanguages: { has: language },
        publication: { ...authorizedPublicationScope(permitted, viewer), revision: permitted.revision } },
      select: { captionTracks: true },
    });
    const track = media && storedTracks(media.captionTracks).find(entry => entry.language === language);
    if (!track || (await closedProfiles([permitted.authorId])).size) return absent();
    return new Response(track.vtt, { headers: { ...headers, "Content-Type": "text/vtt; charset=utf-8", "Content-Language": track.language } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
