import { validateAlternativeKinds, type Alternatives } from "../publications/alternatives";
import { execFile } from "node:child_process";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
import type { PrismaClient } from "../generated/prisma/client.js";
import { mediaSelectionError, type MediaKind } from "../publications/media";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { isPhotoMime, makePublishedPhoto, PhotoUnavailable, readPhotoOriginal } from "./published-photo.server";
import { configuredMediaStorage, type mediaStorage } from "./storage.server";

const run = promisify(execFile);
type Storage = ReturnType<typeof mediaStorage>;
export class MediaSelectionInvalid extends Error {}

export class SelectedMediaUnavailable extends MediaSelectionInvalid {
  constructor(readonly ids: readonly string[], readonly duringCopy = false) {
    super("Un média sélectionné n’est pas disponible dans ta bibliothèque.");
  }
}

export function mediaSelectionMessage(issue: MediaSelectionInvalid, selected: readonly string[]) {
  if (!(issue instanceof SelectedMediaUnavailable)) return issue.message;
  const unavailable = new Set(issue.ids);
  const positions = selected.flatMap((id, index) => unavailable.has(id) ? [index + 1] : []);
  if (!positions.length) return issue.message;
  if (positions.length === 1) return "Un média sélectionné n’est pas disponible (position " + positions[0] +
    "). Retire-le ou remplace-le pour continuer.";
  return "Des médias sélectionnés ne sont pas disponibles (positions " + positions.join(", ") +
    "). Retire-les ou remplace-les pour continuer.";
}

export async function validatedMediaSelection(table: PrismaClient["nodeFriendsMedia"], ownerId: string, ids: readonly string[]) {
  if (!ids.length) return [];
  const found = await table.findMany({
    where: { ownerId, id: { in: [...ids] }, ready: true },
    select: { id: true, objectKey: true, mimeType: true, kind: true, sizeBytes: true },
  });
  const owned = new Map(found.map(item => [item.id, item]));
  if (owned.size !== ids.length) {
    const unavailable = ids.filter(id => !owned.has(id));
    if (unavailable.length) throw new SelectedMediaUnavailable(unavailable);
    throw new MediaSelectionInvalid("La sélection de médias n’est pas valide.");
  }
  const ordered = ids.map(id => owned.get(id)!);
  const error = mediaSelectionError(ordered.map(item => item.kind));
  if (error) throw new MediaSelectionInvalid(error);
  return ordered;
}

export function acceptsPublishedMime(kind: MediaKind, mime: string) {
  if (kind === "PHOTO") return isPhotoMime(mime);
  if (kind === "MUSIC") return mime === "audio/mpeg" || mime === "audio/mp4";
  return mime === "video/mp4";
}

export function remuxArguments(kind: MediaKind, mime: string, source: string, result: string) {
  if (kind === "PHOTO" || !acceptsPublishedMime(kind, mime)) throw new PhotoUnavailable();
  const mp3 = mime === "audio/mpeg";
  const inputOptions = ["-protocol_whitelist", "file", "-f", mp3 ? "mp3" : "mov",
    ...(!mp3 ? ["-enable_drefs", "0", "-use_absolute_path", "0"] : [])];
  return [
    "-nostdin", "-v", "error", ...inputOptions, "-i", source,
    ...(kind === "MUSIC" ? ["-map", "0:a"] : ["-map", "0:V:0", "-map", "0:a?"]),
    "-c", "copy", "-map_metadata", "-1", "-map_metadata:s", "-1", "-map_chapters", "-1",
    ...(mp3 ? ["-f", "mp3", "-id3v2_version", "0", "-write_id3v1", "0"] : ["-f", "mp4", "-movflags", "+faststart"]),
    result,
  ];
}

async function makeAvCopy(storage: Storage, input: ReadableStream<Uint8Array>, item: {
  kind: MediaKind; mimeType: string; sizeBytes: number;
}, objectKey: string) {
  const directory = await mkdtemp(join(tmpdir(), "nf-published-av-"));
  const source = join(directory, "source");
  const result = join(directory, "result");
  let bytes = 0;
  try {
    await pipeline(input.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytes += chunk.byteLength;
        if (bytes > item.sizeBytes) controller.error(new PhotoUnavailable());
        else controller.enqueue(chunk);
      },
    })), createWriteStream(source, { flags: "wx", mode: 0o600 }));
    if (bytes !== item.sizeBytes) throw new PhotoUnavailable();
    // Remux uniquement : ni réencodage ni transmission des tags de fichier.
    await run("ffmpeg", remuxArguments(item.kind, item.mimeType, source, result), { timeout: 60_000, maxBuffer: 128_000 });
    const output = await stat(result);
    if (!output.size) throw new PhotoUnavailable();
    const file = createReadStream(result);
    try {
      await storage.put(objectKey, file, item.mimeType, output.size);
    } finally {
      file.destroy();
    }
    return output.size;
  } finally {
    await rm(directory, { force: true, recursive: true });
  }
}

export async function preparePublishedMedia(ownerId: string, ids: readonly string[], alternatives?: Alternatives) {
  if (!ids.length) return [];
  const db = getNodeFriendsDb();
  const storage = configuredMediaStorage();
  if (!db || !storage) throw new Error("Stockage indisponible.");
  const ordered = await validatedMediaSelection(db.nodeFriendsMedia, ownerId, ids);
  validateAlternativeKinds(ordered, alternatives);
  const prepared = [];
  for (const [index, item] of ordered.entries()) {
    if (!acceptsPublishedMime(item.kind, item.mimeType)) throw new SelectedMediaUnavailable([item.id], true);
    const original = await storage.read(item.objectKey);
    if (!original) throw new SelectedMediaUnavailable([item.id], true);
    const objectKey = `nodefriends/published/${item.kind === "PHOTO" ? "photo-v1" : "av-v1"}/${item.id}`;
    let sizeBytes: number;
    try {
      if (item.kind === "PHOTO") {
        const derivative = await makePublishedPhoto(await readPhotoOriginal(original.body), item.mimeType);
        await storage.put(objectKey, derivative, item.mimeType);
        sizeBytes = derivative.byteLength;
      } else {
        sizeBytes = await makeAvCopy(storage, original.body, item, objectKey);
      }
    } catch (issue) {
      if (issue instanceof PhotoUnavailable) throw new SelectedMediaUnavailable([item.id], true);
      throw issue;
    }
    prepared.push({ kind: item.kind, mediaId: item.id, position: index + 1, mimeType: item.mimeType, objectKey, sizeBytes });
  }
  return prepared;
}
