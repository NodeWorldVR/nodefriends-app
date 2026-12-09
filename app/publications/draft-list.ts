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

export function draftListHref(before: string | null, deleting?: string) {
  const query = new URLSearchParams();
  if (before && publicationId.test(before)) query.set("avant", before.toLowerCase());
  if (deleting && publicationId.test(deleting)) query.set("supprimer", deleting.toLowerCase());
  return draftListPath + (query.size ? "?" + query : "");
}

export function draftDeletionInput(targets: readonly string[], fields: FormData) {
  const versions = fields.getAll("version");
  const intents = fields.getAll("intent");
  const [id] = targets;
  const [version] = versions;
  if (intents.length !== 1 || intents[0] !== "delete-draft" || targets.length !== 1 || !id || !publicationId.test(id)
      || versions.length !== 1 || typeof version !== "string"
      || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(version)) return null;
  const updatedAt = new Date(version);
  if (!Number.isFinite(updatedAt.getTime()) || updatedAt.toISOString() !== version) return null;
  return { id: id.toLowerCase(), updatedAt };
}
