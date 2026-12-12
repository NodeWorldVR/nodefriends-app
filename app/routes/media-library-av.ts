import { uploadKind, uploadKinds } from "../media/audio-video";
import { MediaProbeUnavailable, MediaUploadInvalid, withValidatedAudioVideo } from "../media/audio-video.server";
import { librarySession, saveLibraryAudioVideo } from "../media/library.server";
import { configuredMediaStorage } from "../media/storage.server";
import type { Route } from "./+types/media-library-av";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export function loader() { return new Response(null, { status: 404, headers }); }

export async function action({ request }: Route.ActionArgs) {
  const result = (message: string, status: number) => Response.json({ message }, { status, headers });
  const session = await librarySession(request);
  if (!session) return result("Connecte-toi pour ajouter un média privé.", 401);
  if (request.method !== "POST" || !session.auth.sameOrigin(request)) return result("Ajout non autorisé.", 403);
  const kind = uploadKind(new URL(request.url).searchParams.get("type"));
  if (!kind) return result("Choisis un type de média valide.", 400);
  if (!configuredMediaStorage()) return result("Stockage média non configuré.", 503);
  try {
    await withValidatedAudioVideo(request, kind, input => saveLibraryAudioVideo(session.ownerId, kind, input));
    return result("Média ajouté à ta bibliothèque privée.", 201);
  } catch (issue) {
    if (issue instanceof MediaUploadInvalid) return result("Le fichier ne respecte pas les contraintes. " + uploadKinds[kind].help, 400);
    if (issue instanceof MediaProbeUnavailable) return result("La vérification audio et vidéo n’est pas disponible sur le serveur.", 503);
    return result("Impossible de confirmer l’ajout du média.", 503);
  }
}
