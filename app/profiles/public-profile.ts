import type { ViewerAccess } from "../publications/audience";
import { publicationId } from "../publications/audience";

export const publicProfilePattern = /^\/profils\/([a-f0-9-]+)$/i;
export const publicProfileHref = (userId: string) => "/profils/" + userId;
export function publicProfileId(path: string) {
  const match = publicProfilePattern.exec(path);
  return match && publicationId.test(match[1]) ? match[1].toLowerCase() : null;
}

export function publicAvatarUrl(raw: string | null | undefined) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    // Le mini-profil ne sérialise jamais d’URL munie d’un jeton/identifiant.
    if (url.protocol === "https:" && !url.search && !url.hash && !url.username && !url.password) return url.href;
  } catch { /* L’icône neutre reste disponible. */ }
  return null;
}

export function publicProfileView(identity: { username: string; avatarUrl: string | null }, displayName: string | null | undefined) {
  return { displayName: displayName?.trim() || identity.username, username: identity.username, avatar: publicAvatarUrl(identity.avatarUrl) };
}

export const mayReadProfileDetails = (access: ViewerAccess, hidden: boolean | null) => access === "friend" && hidden === false;
export const friendProfileCoverHref = (userId: string) => publicProfileHref(userId) + "/couverture";
