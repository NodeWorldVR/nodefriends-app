import { verifiedHideProfileDetails } from "../profiles/details-preference.server";
import { configuredMediaStorage } from "../media/storage.server";
import { mayReadProfileDetails, publicProfileHref, publicProfileId } from "../profiles/public-profile";
import { localProfileCoverKey, miniProfile, profileRelationship } from "../profiles/public-profile.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/friend-profile-cover";

const headers = {
  "Cache-Control": "private, no-store", "Content-Type": "image/webp",
  "Cross-Origin-Resource-Policy": "same-origin", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow",
};
const absent = () => new Response(null, { status: 404, headers });

export async function loader({ request, params }: Route.LoaderArgs) {
  const owner = publicProfileId(publicProfileHref(params.id));
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!owner || !auth || !viewer || !await miniProfile(owner) ||
      !mayReadProfileDetails((await profileRelationship(owner, viewer, auth.nodeWorldApi)).access, await verifiedHideProfileDetails(owner))) return absent();
  const key = await localProfileCoverKey(owner);
  const storage = configuredMediaStorage();
  if (!key || !storage) return absent();
  const file = await storage.read(key, undefined, request.signal).catch(() => null);
  if (!file) return absent();
  try {
    const current = await auth.readNodeWorldIdentity(request);
    if (current?.userId === viewer.userId &&
        await miniProfile(owner) && await localProfileCoverKey(owner) === key &&
        mayReadProfileDetails((await profileRelationship(owner, current, auth.nodeWorldApi)).access, await verifiedHideProfileDetails(owner)))
      return new Response(file.body, { headers });
  } catch { /* En cas d’incertitude, aucun octet du fichier n'est servi. */ }
  await file.body.cancel().catch(() => {});
  return absent();
}
