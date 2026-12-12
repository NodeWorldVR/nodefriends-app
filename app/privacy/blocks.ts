import { publicationId as uuid } from "../publications/audience";
import { safeReturnPath } from "../sessions/return-path";

export const privacyPath = "/parametres/confidentialite";
export const blockPath = "/confidentialite/bloquer";

export function blockCancelPath(value: string | null) {
  const local = safeReturnPath(value);
  if (!local) return privacyPath;
  const url = new URL(local, "https://nodefriends.invalid");
  if (url.pathname === "/amis" || url.pathname === "/messages") {
    const peer = url.pathname === "/messages" ? url.searchParams.get("avec") : null;
    return url.pathname + (peer && uuid.test(peer) ? "?avec=" + peer : "");
  }
  const id = url.pathname.match(/^\/publications\/([^/]+)$/)?.[1];
  return id && uuid.test(id) ? "/publications/" + id : privacyPath;
}
export function blockHref(member: string, from: string) {
  return blockPath + "?" + new URLSearchParams({ membre: member, retour: blockCancelPath(from) });
}

export function parseBlockRows(input: unknown) {
  if (!input || typeof input !== "object" || !("blocks" in input) || !Array.isArray(input.blocks)) return null;
  const result: { id: string; username: string }[] = [];
  for (const entry of input.blocks) {
    const user = entry?.user;
    if (typeof user?.id !== "string" || !uuid.test(user.id) || typeof user.username !== "string" || !user.username.trim()) return null;
    result.push({ id: user.id.toLowerCase(), username: user.username });
  }
  return result;
}
