import { publicationId } from "./audience";
import type { MediaKind } from "./media";

export const maxCaptionTracks = 5;
export const maxCaptionBytes = 128 * 1024;
export const maxAltLength = 500;
export const maxTranscriptLength = 18_000;
export const maxAlternativesField = 2 * 1024 * 1024;

export type CaptionTrack = { language: string; vtt: string };
export type MediaAlternative = { alt?: string; transcript?: string; tracks?: CaptionTrack[] };
export type Alternatives = Record<string, MediaAlternative>;
export class InvalidAlternative extends Error {}

export function captionLanguage(raw: string) {
  if (!/^[a-zA-Z]{2,8}(?:-[a-zA-Z0-9]{1,8}){0,6}$/.test(raw)) return null;
  try { return Intl.getCanonicalLocales(raw)[0] ?? null; }
  catch { return null; }
}

const timestamp = "(?:(?:\\d{2,}):)?[0-5]\\d:[0-5]\\d\\.\\d{3}";
const timing = new RegExp(`^(${timestamp})[ \\t]+-->[ \\t]+(${timestamp})(?:[ \\t]+[^\\r\\n]*)?$`);
function millis(value: string) {
  const elements = value.split(":").map(Number);
  return elements.reduce((seconds, number) => seconds * 60 + number, 0) * 1000;
}

/** Importe le texte des cues, sans blocs de style, ressources ni paramètres de mise en page. */
export function normalizeVtt(original: string) {
  if (new TextEncoder().encode(original).length > maxCaptionBytes || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(original)) return null;
  const source = original.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const groups = source.trimEnd().split(/\n(?:[ \t]*\n)+/);
  const title = groups.shift();
  if (!title || !/^WEBVTT(?:[ \t][^\n]*)?$/.test(title) || title.includes("-->")) return null;
  let previous = -1;
  const cues: string[] = [];
  for (const group of groups) {
    if (/^(?:NOTE(?:[ \t\n]|$)|(?:STYLE|REGION)(?:\n|$))/.test(group)) continue;
    const lines = group.split("\n");
    const first = lines.shift()!;
    const cueTiming = first.includes("-->") ? first : lines.shift();
    const match = cueTiming && timing.exec(cueTiming);
    if (!match || !lines.length) return null;
    const start = millis(match[1]), end = millis(match[2]);
    if (!Number.isSafeInteger(Math.round(start)) || !Number.isSafeInteger(Math.round(end)) || start < previous || end <= start) return null;
    previous = start;
    const content = lines.join("\n").replace(/<\/?(?:b|i|u|c(?:\.[\w.-]+)?|v(?: [^<>]*)?|lang(?: [\w-]+)?|ruby|rt)>/gi, "")
      .replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (!content.trim()) return null;
    cues.push(`${match[1]} --> ${match[2]}\n${content}`);
  }
  if (!cues.length) return null;
  const normalized = "WEBVTT\n\n" + cues.join("\n\n") + "\n";
  return new TextEncoder().encode(normalized).length <= maxCaptionBytes ? normalized : null;
}

function sourceRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function limitedText(raw: unknown, limit: number) {
  if (raw === undefined) return undefined;
  if (typeof raw !== "string" || raw.length > limit || raw.includes("\0")) throw new InvalidAlternative("Vérifie la longueur du texte alternatif ou de la transcription.");
  return raw.trim() || undefined;
}

export function parseAlternatives(form: FormData, ids: readonly string[]) {
  const raw = form.get("mediaAlternatives");
  if (raw === null) return undefined;
  if (typeof raw !== "string" || raw.length > maxAlternativesField || form.getAll("mediaAlternatives").length !== 1) throw new InvalidAlternative("Les alternatives de médias ne sont pas valides.");
  let data: unknown;
  try { data = JSON.parse(raw); } catch { throw new InvalidAlternative("Les alternatives de médias ne sont pas valides."); }
  if (!sourceRecord(data)) throw new InvalidAlternative("Les alternatives de médias ne sont pas valides.");
  const output: Alternatives = {};
  for (const [id, entry] of Object.entries(data)) {
    if (!publicationId.test(id) || !ids.includes(id) || !sourceRecord(entry)) throw new InvalidAlternative("Le média associé à cette alternative n’est pas sélectionné.");
    const alt = limitedText(entry.alt, maxAltLength), transcript = limitedText(entry.transcript, maxTranscriptLength);
    const rawTracks = entry.tracks ?? [];
    if (!Array.isArray(rawTracks) || rawTracks.length > maxCaptionTracks) throw new InvalidAlternative("Ajoute au plus cinq pistes de sous-titres par vidéo.");
    const tracks: CaptionTrack[] = [];
    for (const item of rawTracks) {
      const language = sourceRecord(item) && typeof item.language === "string" ? captionLanguage(item.language.trim()) : null;
      const vtt = sourceRecord(item) && typeof item.vtt === "string" ? normalizeVtt(item.vtt) : null;
      if (!language || !vtt) throw new InvalidAlternative("Vérifie le fichier WebVTT et sa langue.");
      if (tracks.some(track => track.language === language)) throw new InvalidAlternative("Ajoute une seule piste par langue.");
      tracks.push({ language, vtt });
    }
    if (alt || transcript || tracks.length) output[id] = { ...(alt ? { alt } : {}), ...(transcript ? { transcript } : {}), ...(tracks.length ? { tracks } : {}) };
  }
  return output;
}

export function validateAlternativeKinds(items: readonly { id: string; kind: MediaKind }[], alternatives?: Alternatives) {
  for (const { id, kind } of items) {
    const entry = alternatives?.[id];
    if (!entry) continue;
    if ((entry.alt && kind !== "PHOTO") || (entry.transcript && kind !== "MUSIC") ||
      (entry.tracks?.length && kind !== "VIDEO" && kind !== "SHORT")) throw new InvalidAlternative("Cette alternative ne correspond pas au type du média sélectionné.");
  }
}

export function alternativeColumns(entry?: MediaAlternative) {
  const tracks = entry?.tracks ?? [];
  return { altText: entry?.alt ?? null, audioTranscript: entry?.transcript ?? null,
    captionLanguages: tracks.map(track => track.language), captionTracks: tracks.map(({ language, vtt }) => ({ language, vtt })) };
}

export function storedTracks(value: unknown): CaptionTrack[] {
  return Array.isArray(value) ? value.filter((track): track is CaptionTrack =>
    sourceRecord(track) && typeof track.language === "string" && captionLanguage(track.language) === track.language && typeof track.vtt === "string")
    .slice(0, maxCaptionTracks) : [];
}

export function storedAlternatives(value: unknown): Alternatives {
  if (!sourceRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).flatMap(([id, entry]) => {
    if (!publicationId.test(id) || !sourceRecord(entry)) return [];
    return [[id, { ...(typeof entry.alt === "string" ? { alt: entry.alt } : {}),
      ...(typeof entry.transcript === "string" ? { transcript: entry.transcript } : {}), tracks: storedTracks(entry.tracks) }]];
  }));
}
