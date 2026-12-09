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

export type PublishedMedia = { kind: MediaKind; position: number; url: string };

export function publishedMediaUrl(publicationId: string, position: number) {
  return `/publications/${publicationId}/media/${position}`;
}
