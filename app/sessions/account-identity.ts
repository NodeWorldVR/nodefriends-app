export type AccountIdentity = { username: string; email: string | null };

function value(value: unknown, limit: number) {
  if (typeof value !== "string" || /[\u0000-\u001f\u007f]/u.test(value)) return null;
  const text = value.trim();
  return text && text.length <= limit ? text : null;
}

export function parseAccountIdentity(payload: unknown, owner: string): AccountIdentity | null {
  if (!payload || typeof payload !== "object" || !("user" in payload) ||
    !payload.user || typeof payload.user !== "object") return null;
  if (("banned" in payload && payload.banned === true) ||
    ("onboardingRequired" in payload && payload.onboardingRequired === true)) return null;
  const user = payload.user as { id?: unknown; username?: unknown; email?: unknown };
  if (user.id !== owner) return null;
  const username = value(user.username, 80);
  return username ? { username, email: value(user.email, 254) } : null;
}
