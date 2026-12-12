import { publicationId as uuid } from "../publications/audience";

export const inviteAcceptancePath = "/groupes/invitation";
export const inviteLifetimeMs = 7 * 24 * 60 * 60 * 1_000;
const profileOrigin = "https://app.nodeworldvr.com";
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

export function nodeWorldProfileId(input: unknown) {
  if (typeof input !== "string" || input.length > 300) return null;
  try {
    const url = new URL(input.trim());
    if (url.origin !== profileOrigin || url.username || url.password) return null;
    const match = /^\/users\/([^/]+)\/?$/.exec(url.pathname);
    return match && uuid.test(match[1]) ? match[1].toLowerCase() : null;
  } catch {
    return null;
  }
}

export function inviteToken(value: unknown): string | null {
  return typeof value === "string" && tokenPattern.test(value) ? value : null;
}

export function groupInviteLink(origin: string, token: string) {
  return inviteToken(token) ? new URL(inviteAcceptancePath + "#" + token, origin).href : null;
}

export function inviteExpiresAt(now = new Date()) {
  return new Date(now.getTime() + inviteLifetimeMs);
}
