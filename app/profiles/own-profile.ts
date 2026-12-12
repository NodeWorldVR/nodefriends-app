export const ownProfilePath = "/profil";
export const profileCoverPath = "/profil/couverture";

type Identity = { username: string; avatar: string | null };
type LocalDetails = { displayName: string | null; bio: string | null; city: string | null; interests: string[]; coverKey: string | null };

export function profileCoverKey(userId: string, key: string | null | undefined) {
  if (!key || !key.startsWith("nodefriends/profils/" + userId + "/")) return null;
  const leaf = key.slice(key.lastIndexOf("/") + 1);
  return /^[a-f0-9-]{36}\.webp$/.test(leaf) && key === "nodefriends/profils/" + userId + "/" + leaf ? key : null;
}

function clean(value: string | null | undefined) {
  return value?.trim() || null;
}

export function parseOwnIdentity(payload: unknown, userId: string, api: URL): Identity | null {
  if (!payload || typeof payload !== "object" || !("user" in payload) || !payload.user || typeof payload.user !== "object") return null;
  const value = payload.user as { id?: unknown; username?: unknown; profileImageUrl?: unknown };
  if (value.id !== userId || typeof value.username !== "string" || !value.username.trim()) return null;
  let avatar: string | null = null;
  if (typeof value.profileImageUrl === "string" && value.profileImageUrl.trim()) {
    try {
      const url = new URL(value.profileImageUrl, api);
      if (url.protocol === "https:" && !url.username && !url.password) avatar = url.href;
    } catch { /* Aucun avatar utilisable. */ }
  }
  return { username: value.username.trim(), avatar };
}

export function parseMembershipDate(payload: unknown, userId: string) {
  if (!payload || typeof payload !== "object" || !("user" in payload) || !payload.user || typeof payload.user !== "object") return null;
  const value = payload.user as { id?: unknown; createdAt?: unknown };
  if (value.id !== userId || typeof value.createdAt !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value.createdAt)) return null;
  const date = new Date(value.createdAt);
  return Number.isFinite(date.getTime()) && date.toISOString() === value.createdAt ? value.createdAt : null;
}

export function ownProfileView(userId: string, identity: Identity | null, local: LocalDetails | null, memberSince: string | null) {
  return {
    displayName: clean(local?.displayName) ?? identity?.username ?? null,
    username: identity?.username ?? null,
    avatar: identity?.avatar ?? null,
    bio: clean(local?.bio),
    city: clean(local?.city),
    interests: local?.interests.map(value => value.trim()).filter(Boolean) ?? [],
    hasCover: Boolean(profileCoverKey(userId, local?.coverKey)),
    memberSince,
  };
}
