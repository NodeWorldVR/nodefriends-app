import { createReadStream } from "node:fs";
import { open } from "node:fs/promises";
import { join } from "node:path";
import type { PrismaClient } from "../generated/prisma/client";
import type { mediaStorage } from "../media/storage.server";
import { ArchiveFile } from "./zip.server";
import { exportBody, MessengerExportUnavailable, type messengerExportSource, type MessengerReason } from "./source-messenger.server";

const pageSize = 100;
const extensions: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "audio/mpeg": "mp3", "audio/mp4": "m4a", "video/mp4": "mp4",
};
const json = (obj: unknown) => Buffer.from(JSON.stringify(obj));
const mediaPath = (row: { id: string; mimeType: string }) => "medias/" + row.id + "." + (extensions[row.mimeType] ?? "bin");
type Sources = {
  db: PrismaClient;
  owner: string;
  storage: Pick<ReturnType<typeof mediaStorage>, "read">;
  messenger: ReturnType<typeof messengerExportSource>;
  signal: AbortSignal;
};
const next = (after: string | undefined) => after ? { id: { gt: after } } : {};

async function* paginate<T extends { id: string }>(get: (after?: string) => Promise<T[]>, signal: AbortSignal): AsyncGenerator<T> {
  let after: string | undefined;
  while (true) {
    signal.throwIfAborted();
    const rows = await get(after);
    for (const item of rows) yield item;
    if (rows.length < pageSize) return;
    after = rows.at(-1)!.id;
  }
}
async function* array<T>(rows: AsyncIterable<T>, map: (row: T) => unknown) {
  let separator = "[";
  for await (const row of rows) {
    yield Buffer.from(separator + JSON.stringify(map(row)));
    separator = ",";
  }
  yield Buffer.from(separator === "[" ? "[]" : "]");
}

export async function assembleArchive(folder: string, { db, owner, storage, messenger, signal }: Sources, now = new Date()) {
  const archivePath = join(folder, "archive.zip");
  const zip = await ArchiveFile.create(archivePath);
  const recent = { createdAt: { lte: now } };
  const page = { orderBy: { id: "asc" }, take: pageSize } as const;
  const posts = () => paginate(after => db.nodeFriendsPublication.findMany({
    where: { authorId: owner, ...recent, ...next(after) }, ...page, select: {
      id: true, audience: true, body: true, createdAt: true, groupId: true, commentPolicy: true,
      publishedMedia: { where: { media: { ownerId: owner, ready: true, ...recent } },
        orderBy: { position: "asc" }, select: { mediaId: true, position: true, altText: true, audioTranscript: true, captionTracks: true } },
    },
  }), signal);
  const comments = () => paginate(after => db.nodeFriendsPublicationComment.findMany({
    where: { authorId: owner, deletedAt: null, ...recent, ...next(after) }, ...page,
    select: { id: true, body: true, createdAt: true, editedAt: true },
  }), signal);
  const media = () => paginate(after => db.nodeFriendsMedia.findMany({
    where: { ownerId: owner, ready: true, ...recent, ...next(after) }, ...page,
    select: { id: true, fileName: true, mimeType: true, sizeBytes: true, createdAt: true, objectKey: true },
  }), signal);
  async function* localJson() {
    const [account, notifications, profile] = await Promise.all([
      db.nodeFriendsAccountPreference.findUnique({ where: { userId: owner }, select: { shortsAutoplay: true } }),
      db.nodeFriendsNotificationPreference.findMany({ where: { userId: owner }, orderBy: { category: "asc" }, select: { category: true, enabled: true } }),
      db.nodeFriendsProfileDetails.findUnique({ where: { userId: owner }, select: { displayName: true, bio: true, city: true, interests: true } }),
    ]);
    yield Buffer.from('{"version":1,"reglages":' + JSON.stringify({ shortsAutoplay: account?.shortsAutoplay ?? true, notifications }) + ',"profil":' + JSON.stringify(profile) + ',"publications":');
    yield* array(posts(), ({ groupId, ...row }) => ({ ...row, enGroupe: groupId !== null }));
    yield Buffer.from(',"commentaires":');
    yield* array(comments(), row => row);
    yield Buffer.from(',"medias":');
    yield* array(media(), ({ objectKey: _key, ...row }) => ({ ...row, fichier: mediaPath(row) }));
    yield Buffer.from("}\n");
  }
  let messengerReason: MessengerReason | null = null;
  let messages = 0, photos = 0, receivedPage = false;
  try {
    await zip.add("nodefriends.json", localJson(), signal);
    for await (const row of media()) {
      // La clé de l’original est issue de l’id appartenant au titulaire, jamais d’un paramètre d’URL.
      if (row.objectKey !== "nodefriends/media/" + row.id) throw new Error("Clé d’original incorrecte.");
      const blob = await storage.read(row.objectKey, undefined, signal);
      if (!blob) throw new Error("Original NodeFriends indisponible.");
      await zip.add(mediaPath(row), exportBody(blob.body, signal), signal, row.sizeBytes);
    }
    const beforeMessenger = zip.checkpoint();
    const messengerPath = join(folder, "messages.json");
    try {
      const file = await open(messengerPath, "wx", 0o600);
      try {
        await file.writeFile("[");
        for await (const page of messenger.pages()) {
          receivedPage = true;
          for (const msg of page) {
            let fichier: string | null = null;
            if (msg.hasImage) {
              const photo = await messenger.photo(msg.id);
              fichier = "messenger/photos/" + msg.id + "." + photo.extension;
              await zip.add(fichier, photo.bytes, signal);
              photos++;
            }
            const { hasImage: _attachment, ...text } = msg;
            await file.writeFile((messages === 0 ? "" : ",") + JSON.stringify({ ...text, photo: fichier }));
            messages++;
          }
        }
        await file.writeFile("]\n");
      } finally { await file.close(); }
      await zip.add("messenger/messages.json", createReadStream(messengerPath), signal);
    } catch (issue) {
      signal.throwIfAborted();
      if (!(issue instanceof MessengerExportUnavailable)) throw issue;
      await zip.rollback(beforeMessenger);
      messengerReason = receivedPage && issue.reason === "unavailable" ? "interrupted" : issue.reason;
    }
    await zip.add("manifeste.json", json({
      version: 1, creeLe: now.toISOString(), nodefriends: "inclus",
      messenger: messengerReason
        ? { statut: "non_inclus", raison: messengerReason, avertissement: "Messages et photos Messenger non inclus." }
        : { statut: "complet", messages, photos },
    }), signal);
    signal.throwIfAborted();
    return { archivePath, size: await zip.finish(), messengerReason };
  } finally { await zip.close(); }
}
