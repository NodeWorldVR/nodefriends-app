import { publicationSubmission, publicationSubmissionField } from "../publications/publish-attempt";
import { maxAlternativesField, storedAlternatives, type Alternatives } from "../publications/alternatives";
export const draftSessionPath = "/session/redaction";
export const draftActorField = "_draftActor";
export type DraftKind = "publication" | "comment" | "message" | "report";
export type DraftValues = { body?: string; audience?: "FRIENDS" | "PUBLIC"; media?: string[]; alternatives?: Alternatives; revision?: string; uncertain?: boolean; submission?: string; reason?: string; details?: string; context?: string[] };
export type Draft = { actor: string; path: string; key: string; values: DraftValues };

const id = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
export function isDraftKind(value: unknown): value is DraftKind {
  return value === "publication" || value === "comment" || value === "message" || value === "report";
}
function string(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value : undefined;
}
function ids(form: FormData, key: string, maximum: number) {
  return [...new Set(form.getAll(key).filter((value): value is string => typeof value === "string" && id.test(value)))].slice(0, maximum);
}
export function draftValues(kind: DraftKind, form: FormData): DraftValues {
  if (kind === "report") return { submission: ids(form, "submission", 1)[0], reason: string(form, "reason"), details: string(form, "details"), context: ids(form, "context", 5) };
  if (kind !== "publication") return { body: string(form, "body") };
  const audience = string(form, "audience");
  const rawAlternatives = string(form, "mediaAlternatives");
  let alternatives: Alternatives | undefined;
  if (rawAlternatives && rawAlternatives.length <= maxAlternativesField) {
    try { alternatives = storedAlternatives(JSON.parse(rawAlternatives)); } catch { /* Rien à restaurer. */ }
  }
  return { body: string(form, "body"), ...(form.has(publicationSubmissionField) ? { submission: publicationSubmission(form) ?? undefined } : {}), revision: string(form, "revision"), alternatives, ...(audience === "FRIENDS" || audience === "PUBLIC" ? { audience } : {}), media: ids(form, "mediaId", 12) };
}
export function retainedSelection(ids: readonly string[], permitted: readonly string[]) {
  const allowed = new Set(permitted);
  return ids.filter(id => allowed.has(id));
}
export function draftActorMatches(form: FormData, actor: string) {
  const bound = form.getAll(draftActorField);
  return !bound.length || bound.length === 1 && bound[0] === actor;
}

export function commentDraftKey(postId: string, parentId?: string, editing?: string) {
  return `comment:${postId}:${editing ? "edit:" + editing : parentId ? "reply:" + parentId : "new"}`;
}
