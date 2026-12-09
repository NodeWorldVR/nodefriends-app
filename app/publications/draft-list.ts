import { publicationId } from "./audience";
import { publicationCreatePath } from "./publish-attempt";

export const draftListPath = "/publications/brouillons";
export const draftListPageSize = 20;

export function resumeDraftHref(id: string, groupId: string | null) {
  if (!publicationId.test(id) || (groupId !== null && !publicationId.test(groupId))) return null;
  const query = new URLSearchParams({ brouillon: id.toLowerCase() });
  if (groupId) query.set("groupe", groupId.toLowerCase());
  return publicationCreatePath + "?" + query;
}

export function draftExcerpt(body: string, length = 120) {
  // Compter les points de code sans couper un emoji ; ne sortir qu’un extrait.
  const text = body.trim();
  if (!text) return "Brouillon sans texte";
  let result = "", count = 0;
  for (const point of text) {
    if (count++ === length) return result.trimEnd() + "…";
    result += point;
  }
  return result;
}
