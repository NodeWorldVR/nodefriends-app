import { publicationId as uuid } from "../publications/audience";

export const reportReasons = {
  harassment: "Harcèlement",
  discrimination: "Haine ou discrimination",
  violence: "Violence ou menaces",
  sexual: "Contenu sexuel",
  sexualization_adult: "Sexualisation d’adultes",
  sexualization_child: "Sexualisation d’enfants",
  danger_minors: "Mise en danger de mineurs",
  spam: "Spam",
  fraud: "Arnaque ou usurpation d’identité",
  privacy: "Atteinte à la vie privée",
  other: "Autre",
} as const;

export const targetLabels = {
  publication: "Publication", media: "Média", comment: "Commentaire",
  profile: "Profil", group: "Groupe", message: "Message Messenger",
} as const;

export type TargetKind = keyof typeof targetLabels;
export type ReportTarget = { kind: TargetKind; id: string; post: string | null; position: number | null; peer: string | null; before: string | null; revision?: number };
export const maxContextMessages = 5;
export const maxReportDetails = 2000;
export const evidenceRetentionMs = 30 * 24 * 60 * 60 * 1000;

export function parseReportTarget(search: URLSearchParams): ReportTarget | null {
  const kind = search.get("type");
  const id = search.get("id");
  const post = search.get("post");
  const peer = search.get("avec");
  const before = search.get("avant");
  const raw = search.get("media");
  const revision = search.get("rev");
  if (!kind || !Object.hasOwn(targetLabels, kind) || !id || !uuid.test(id)) return null;
  if (kind === "media" && (!raw || !/^([1-9]|1[0-2])$/.test(raw))) return null;
  if (kind === "media" && revision !== null && !/^\d{1,10}$/.test(revision)) return null;
  if (kind === "comment" && (!post || !uuid.test(post))) return null;
  if (kind === "message" && (!peer || !uuid.test(peer) || before && !uuid.test(before))) return null;
  return { kind: kind as TargetKind, id: id.toLowerCase(), post: kind === "comment" ? post!.toLowerCase() : null,
    position: kind === "media" ? Number(raw) : null,
    ...(kind === "media" && revision !== null ? { revision: Number(revision) } : {}),
    peer: kind === "message" ? peer!.toLowerCase() : null, before: kind === "message" && before ? before.toLowerCase() : null };
}

export function reportHref(kind: TargetKind, id: string, extra?: Record<string, string>) {
  return "/signalement?" + new URLSearchParams({ ...extra, type: kind, id }).toString();
}

export function parseReportInput(form: FormData, target: ReportTarget) {
  const submissionId = form.get("submission");
  const reason = form.get("reason");
  const details = form.get("details");
  const context = form.getAll("context");
  if (typeof submissionId !== "string" || !uuid.test(submissionId) || typeof reason !== "string" ||
    !Object.hasOwn(reportReasons, reason) || typeof details !== "string" || details.length > maxReportDetails ||
    context.length > maxContextMessages || target.kind !== "message" && context.length ||
    context.some(id => typeof id !== "string" || !uuid.test(id)) ) return null;
  const ids = (context as string[]).map(id => id.toLowerCase());
  if (new Set(ids).size !== ids.length || ids.includes(target.id)) return null;
  return { submissionId: submissionId.toLowerCase(), reason, details: details.trim(), context: ids };
}
