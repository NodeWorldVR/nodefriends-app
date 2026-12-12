import sharp from "sharp";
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

export async function readPhotoOriginal(stream: ReadableStream<Uint8Array>) {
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
