import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { lockClosureUsers } from "../closure/repository.server";
import { closureState, sessionAfterClosure } from "../closure/state";
import { saveLibraryPhoto } from "../media/library.server";
import { inspectPhoto, maxPhotoBytes } from "../media/photo.server";
import { configuredMediaStorage } from "../media/storage.server";
import { nodeFriendsAccessSuspended } from "../moderation/account-restriction.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { CoverChange, ProfileFields } from "./edit";
import { profileCoverKey } from "./own-profile";

const photos = new Set(["image/jpeg", "image/png", "image/webp"]);
const localFields = { displayName: true, bio: true, city: true, interests: true } as const;

export async function readEditableProfile(userId: string) {
  const db = getNodeFriendsDb()!;
  const [values, library] = await Promise.all([
    db.nodeFriendsProfileDetails.findUnique({ where: { userId }, select: { ...localFields, coverKey: true } }),
    db.nodeFriendsMedia.findMany({ where: { ownerId: userId, kind: "PHOTO", ready: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: { id: true, fileName: true } }),
  ]);
  const { coverKey, ...fields } = values ?? { displayName: null, bio: null, city: null, interests: [], coverKey: null };
  return { fields, hasCover: Boolean(profileCoverKey(userId, coverKey)), library };
}

class UnreadableCover extends Error {}
type Storage = NonNullable<ReturnType<typeof configuredMediaStorage>>;
async function loadLibraryPhoto(storage: Storage, owner: string, id: string, signal: AbortSignal) {
  const record = await getNodeFriendsDb()!.nodeFriendsMedia.findFirst({
    where: { ownerId: owner, id, kind: "PHOTO", ready: true },
    select: { objectKey: true, sizeBytes: true, mimeType: true },
  });
  if (!record || record.objectKey !== "nodefriends/media/" + id ||
      !photos.has(record.mimeType) || record.sizeBytes < 1 || record.sizeBytes > maxPhotoBytes)
    throw new UnreadableCover();
  const file = await storage.read(record.objectKey, undefined, signal);
  if (!file) throw new UnreadableCover();
  const reader = file.body.getReader();
  const chunks: Buffer[] = [];
  let size = 0;
  try {
    for (;;) {
      signal.throwIfAborted();
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > record.sizeBytes) throw new UnreadableCover();
      chunks.push(Buffer.from(chunk.value));
    }
  } finally { await reader.cancel().catch(() => {}); }
  if (size !== record.sizeBytes) throw new UnreadableCover();
  return Buffer.concat(chunks, size);
}

export async function editOwnProfile(viewer: { userId: string; issuedAt: Date }, fields: ProfileFields, cover: CoverChange, signal: AbortSignal) {
  const userId = viewer.userId;
  const db = getNodeFriendsDb()!;
  const storage = configuredMediaStorage();
  let created: string | undefined;
  let committed = false;
  try {
    if (cover.kind === "upload" || cover.kind === "library") {
      if (!storage) return "unavailable";
      const photo = cover.kind === "upload" ? await inspectPhoto(cover.file) : null;
      if (cover.kind === "upload" && !photo) return "invalid-photo";
      const original = cover.kind === "library" ? await loadLibraryPhoto(storage, userId, cover.id, signal) : photo!.body;
      // Ne pas diffuser l’original, ni conserver ses métadonnées dans la copie.
      const derivative = await sharp(original, { limitInputPixels: 40_000_000, failOn: "warning" }).timeout({ seconds: 60 })
        .rotate().resize({ width: 1600, height: 900, fit: "inside", withoutEnlargement: true }).webp().toBuffer();
      signal.throwIfAborted();
      created = "nodefriends/profils/" + userId + "/" + randomUUID() + ".webp";
      await storage.put(created, derivative, "image/webp", derivative.byteLength);
      if (photo) await saveLibraryPhoto(userId, photo);
    }
    const result = await db.$transaction(async tx => {
      await lockClosureUsers(tx, [userId]);
      const state = await tx.nodeFriendsClosure.findUnique({ where: { userId } });
      if (closureState(state, new Date()) !== "active" || !sessionAfterClosure(state, viewer.issuedAt) ||
          await nodeFriendsAccessSuspended(tx, userId)) return null;
      const previous = await tx.nodeFriendsProfileDetails.findUnique({ where: { userId }, select: { coverKey: true } });
      const newCover = cover.kind === "keep" ? {} : { coverKey: created ?? null };
      await tx.nodeFriendsProfileDetails.upsert({
        where: { userId }, create: { userId, ...fields, ...newCover }, update: { ...fields, ...newCover },
      });
      return { replaced: cover.kind === "keep" ? null : profileCoverKey(userId, previous?.coverKey) };
    });
    if (!result) return "forbidden";
    committed = true;
    if (result.replaced && storage) await storage.deleteProfileCover(result.replaced).catch(() => {});
    return "saved";
  } catch (issue) {
    if (issue instanceof UnreadableCover) return "missing-photo";
    return "unavailable";
  } finally {
    if (!committed && created && storage) await storage.deleteProfileCover(created).catch(() => {});
  }
}
