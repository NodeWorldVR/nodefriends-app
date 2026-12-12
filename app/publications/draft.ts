import { publicationId } from "./audience";

import { maxAttachments } from "./media";

export function parseDraftRevision(form: FormData) {
  const values = form.getAll("revision");
  const [value] = values;
  if (values.length !== 1 || typeof value !== "string"
    || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value ? date : null;
}

export function parseDraftInput(form: FormData, groupId: string | null = null) {
  const draft = form.get("draftId");
  const body = form.get("body");
  const audience = groupId ? "FRIENDS" : form.get("audience");
  const selected = form.getAll("mediaId");
  if (groupId && !publicationId.test(groupId)) return null;
  if (typeof body !== "string" || (audience !== "FRIENDS" && audience !== "PUBLIC")) return null;
  if (draft !== null && (typeof draft !== "string" || !publicationId.test(draft))) return null;
  if (selected.length > maxAttachments || (body.trim() === "" && selected.length === 0)) return null;
  if (!selected.every((id): id is string => typeof id === "string" && publicationId.test(id))) return null;
  const mediaIds = selected.map(id => id.toLowerCase());
  if (new Set(mediaIds).size !== mediaIds.length) return null;
  return { id: draft?.toLowerCase() ?? null, body, audience, mediaIds, groupId } as const;
}

export function reorderMedia(ids: string[], id: string, direction: -1 | 1) {
  const from = ids.indexOf(id);
  const target = from + direction;
  if (from < 0 || target < 0 || target >= ids.length) return ids;
  const next = [...ids];
  [next[from], next[target]] = [next[target], next[from]];
  return next;
}
