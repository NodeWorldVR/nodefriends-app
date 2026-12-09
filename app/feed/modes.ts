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
