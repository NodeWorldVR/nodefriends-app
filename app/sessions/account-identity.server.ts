import { parseAccountIdentity } from "./account-identity";

export async function readAccountIdentity(api: URL, owner: { userId: string; idToken: string }, signal: AbortSignal) {
  try {
    const response = await fetch(new URL("profiles/me", api), {
      headers: { Authorization: "Bearer " + owner.idToken, Accept: "application/json" },
      redirect: "error", cache: "no-store", signal: AbortSignal.any([signal, AbortSignal.timeout(5_000)]),
    });
    return response.ok ? parseAccountIdentity(await response.json(), owner.userId) : null;
  } catch {
    return null;
  }
}
