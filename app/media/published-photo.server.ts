import sharp from "sharp";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredMediaStorage } from "./storage.server";
import { maxPhotoBytes } from "./photo.server";

const formats = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
} as const;
export type PhotoMime = keyof typeof formats;
export class PhotoUnavailable extends Error {}

export function isPhotoMime(value: string): value is PhotoMime {
  return Object.hasOwn(formats, value);
}

async function readOriginal(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const chunks: Buffer[] = [];
  let size = 0;
  try {
    for (;;) {
      const result = await reader.read();
      if (result.done) break;
      size += result.value.byteLength;
      if (size > maxPhotoBytes) {
        await reader.cancel();
        throw new PhotoUnavailable();
      }
      chunks.push(Buffer.from(result.value));
    }
    return Buffer.concat(chunks, size);
  } finally {
    reader.releaseLock();
  }
}

export async function makePublishedPhoto(original: Buffer, mimeType: string) {
  if (!isPhotoMime(mimeType)) throw new PhotoUnavailable();
  const image = sharp(original, { animated: true, failOn: "warning", limitInputPixels: 40_000_000 }).timeout({ seconds: 60 });
  const input = await image.metadata();
  if (input.format !== formats[mimeType]) throw new PhotoUnavailable();
  // Sharp enlève les métadonnées par défaut. L’orientation est appliquée aux pixels avant l’encodage.
  return image.autoOrient().toFormat(formats[mimeType]).toBuffer();
}

export async function preparePublishedPhotos(ownerId: string, mediaIds: readonly string[]) {
  if (!mediaIds.length) return [];
  const db = getNodeFriendsDb();
  const storage = configuredMediaStorage();
  if (!db || !storage) throw new Error("Stockage indisponible.");
  const found = await db.nodeFriendsMedia.findMany({
    where: { ownerId, id: { in: [...mediaIds] }, kind: "PHOTO", ready: true },
    select: { id: true, objectKey: true, mimeType: true },
  });
  const owned = new Map(found.map(photo => [photo.id, photo]));
  if (owned.size !== mediaIds.length) throw new PhotoUnavailable();
  const prepared = [];
  for (const [index, id] of mediaIds.entries()) {
    const source = owned.get(id)!;
    const original = await storage.read(source.objectKey);
    if (!original) throw new PhotoUnavailable();
    const bytes = await readOriginal(original.body);
    const derivative = await makePublishedPhoto(bytes, source.mimeType);
    // L’original est immutable ; le nom versionné ne pointe jamais vers le fichier de bibliothèque.
    const objectKey = `nodefriends/published/photo-v1/${id}`;
    await storage.put(objectKey, derivative, source.mimeType);
    prepared.push({ mediaId: id, position: index + 1, mimeType: source.mimeType, objectKey });
  }
  return prepared;
}
