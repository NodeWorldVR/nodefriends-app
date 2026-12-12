export type MediaKind = "PHOTO" | "MUSIC" | "VIDEO" | "SHORT";

export const mediaLabels: Record<MediaKind, string> = {
  PHOTO: "Photo", MUSIC: "Musique", VIDEO: "Vidéo classique", SHORT: "Short",
};

export const attachmentLimits: Record<MediaKind, number> = { PHOTO: 10, MUSIC: 1, VIDEO: 1, SHORT: 1 };
export const maxAttachments = attachmentLimits.PHOTO + attachmentLimits.MUSIC + attachmentLimits.VIDEO;

export function mediaSelectionError(kinds: readonly MediaKind[]) {
  if (kinds.includes("SHORT") && kinds.length !== 1) return "Un Short doit être le seul média de sa publication.";
  const count = { PHOTO: 0, MUSIC: 0, VIDEO: 0, SHORT: 0 };
  for (const kind of kinds) count[kind]++;
  if (count.PHOTO > attachmentLimits.PHOTO) return "Tu peux ajouter jusqu’à 10 photos.";
  if (count.MUSIC > attachmentLimits.MUSIC) return "Tu peux ajouter une seule piste audio.";
  if (count.VIDEO > attachmentLimits.VIDEO) return "Tu peux ajouter une seule vidéo classique.";
  return null;
}

export type CaptionLink = { language: string; url: string };
export type PublishedMedia = { kind: MediaKind; position: number; url: string; alt?: string; transcript?: string; tracks?: CaptionLink[] };

export function publishedMediaUrl(publicationId: string, position: number) {
  return `/publications/${publicationId}/media/${position}`;
}

export const mediaPresentationSelection = { position: true, kind: true, mediaId: true, altText: true, audioTranscript: true, captionLanguages: true } as const;

export function captionUrl(publication: string, position: number, media: string, language: string) {
  return `${publishedMediaUrl(publication, position)}/sous-titres/${media}/${encodeURIComponent(language)}`;
}

export function presentedMedia(publication: string, part: { position: number; kind: MediaKind; mediaId: string;
  altText: string | null; audioTranscript: string | null; captionLanguages: string[];
}): PublishedMedia {
  return { position: part.position, kind: part.kind, url: publishedMediaUrl(publication, part.position),
    ...(part.kind === "PHOTO" && part.altText ? { alt: part.altText } : {}),
    ...(part.kind === "MUSIC" && part.audioTranscript ? { transcript: part.audioTranscript } : {}),
    ...((part.kind === "VIDEO" || part.kind === "SHORT") && part.captionLanguages.length ? { tracks: part.captionLanguages.map(language => ({
      language, url: captionUrl(publication, part.position, part.mediaId, language),
    })) } : {}),
  };
}
