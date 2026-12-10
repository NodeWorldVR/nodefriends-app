import { publicationId } from "../publications/audience";

export const feedModes = [
  { id: "classique", label: "Classique", href: "/fil" },
  { id: "galerie", label: "Galerie", href: "/fil?mode=galerie" },
  { id: "shorts", label: "Shorts", href: "/fil?mode=shorts" },
] as const;
export type FeedMode = typeof feedModes[number]["id"];

export function resolveFeedMode(value: string | null): FeedMode {
  return value === "galerie" || value === "shorts" ? value : "classique";
}

export function personalFeedAuthors(userId: string, confirmedFriends: readonly { id: string }[]) {
  return [...new Set([userId, ...confirmedFriends.map(friend => friend.id)])];
}

export function feedPageHref(mode: FeedMode, before: string) {
  const params = new URLSearchParams(mode === "classique" ? {} : { mode });
  params.set("avant", before);
  return "/fil?" + params;
}

export function galleryPublicationHref(id: string) {
  return `/publications/${id}`;
}

export function galleryEntry(id: string, viewer: string, before: string | null) {
  return { gallery: { id, viewer, before: before && publicationId.test(before) ? before : null } };
}

export function galleryReturnHref(state: unknown, id: string, viewer: string | null) {
  if (!viewer || !state || typeof state !== "object" || !("gallery" in state)) return null;
  const entry = state.gallery;
  if (!entry || typeof entry !== "object" || !("id" in entry) || entry.id !== id ||
    !("viewer" in entry) || entry.viewer !== viewer) return null;
  const before = "before" in entry && typeof entry.before === "string" && publicationId.test(entry.before)
    ? entry.before : null;
  return before ? feedPageHref("galerie", before) : feedModes[1].href;
}

export function classicEntry(id: string, viewer: string) {
  return { classique: { id, viewer } };
}

export function hasClassicOrigin(state: unknown, id: string, viewer: string | null) {
  if (!viewer || !publicationId.test(id) || !state || typeof state !== "object" || !("classique" in state)) return false;
  const entry = state.classique;
  return Boolean(entry && typeof entry === "object" && "id" in entry && entry.id === id &&
    "viewer" in entry && entry.viewer === viewer);
}
