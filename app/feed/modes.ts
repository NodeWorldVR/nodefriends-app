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
  return `/publications/${id}?depuis=galerie`;
}

export function galleryReturnHref(from: string | null) {
  return from === "galerie" ? feedModes[1].href : null;
}
