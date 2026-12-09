import { canReadPersonalPublication, publicationId, type PublicationAudience, type ViewerAccess } from "./audience";

export function publicationShareUrl(origin: string, id: string) {
  return publicationId.test(id) ? new URL("/publications/" + id, origin).href : null;
}

export function parseRepostInput(form: FormData) {
  const requestId = form.get("requestId");
  const body = form.get("body");
  if (typeof requestId !== "string" || !publicationId.test(requestId) ||
      typeof body !== "string" || body.includes("\u0000")) return null;
  return { requestId, body: body.trim() };
}

export function canSeeRepost(hasReposterInNetwork: boolean, originalAudience: PublicationAudience, access: ViewerAccess) {
  return hasReposterInNetwork && access !== "guest" && canReadPersonalPublication(originalAudience, access);
}

export function newestFirst(a: { createdAt: Date; id: string }, b: { createdAt: Date; id: string }) {
  return b.createdAt.getTime() - a.createdAt.getTime() || (a.id === b.id ? 0 : a.id < b.id ? 1 : -1);
}
