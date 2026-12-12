import { createReadStream } from "node:fs";
import { uploadKinds, type UploadKind } from "./audio-video";
import { randomUUID } from "node:crypto";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import { publicationId } from "../publications/audience";
import { configuredMediaStorage } from "./storage.server";

export async function librarySession(request: Request) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth) return null;
  const identity = await auth.readNodeWorldIdentity(request);
  return identity ? { auth, ownerId: identity.userId } : null;
}

export async function listLibraryMedia(ownerId: string) {
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Base NodeFriends indisponible.");
  return db.nodeFriendsMedia.findMany({
    where: { ownerId, ready: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, fileName: true, kind: true, sizeBytes: true },
  });
}

export async function findLibraryMedia(ownerId: string, id: string) {
  const db = getNodeFriendsDb();
  if (!db || !publicationId.test(id)) return null;
  return db.nodeFriendsMedia.findFirst({
    where: { ownerId, id, ready: true },
    select: { objectKey: true, mimeType: true, sizeBytes: true },
  });
}

export async function saveLibraryPhoto(ownerId: string, photo: {
  body: Buffer; mimeType: string; sizeBytes: number; fileName: string;
}) {
  const storage = configuredMediaStorage();
  const db = getNodeFriendsDb();
  if (!storage || !db) throw new Error("Bibliothèque non configurée.");
  const id = randomUUID();
  const objectKey = `nodefriends/media/${id}`;
  await db.nodeFriendsMedia.create({
    data: { id, ownerId, objectKey, kind: "PHOTO", fileName: photo.fileName, mimeType: photo.mimeType, sizeBytes: photo.sizeBytes },
    select: { id: true },
  });
  // Un transfert non confirmé n’est ni listé ni lisible ; l’intention reste traçable.
  await storage.put(objectKey, photo.body, photo.mimeType);
  return db.nodeFriendsMedia.update({ where: { id }, data: { ready: true }, select: { id: true } });
}


export async function saveLibraryAudioVideo(ownerId: string, upload: UploadKind, input: {
  path: string; mimeType: string; sizeBytes: number; fileName: string;
}) {
  const storage = configuredMediaStorage();
  const db = getNodeFriendsDb();
  if (!storage || !db) throw new Error("Bibliothèque non configurée.");
  const id = randomUUID();
  const objectKey = `nodefriends/media/${id}`;
  await db.nodeFriendsMedia.create({ data: {
    id, ownerId, objectKey, kind: uploadKinds[upload].kind, fileName: input.fileName,
    mimeType: input.mimeType, sizeBytes: input.sizeBytes,
  }, select: { id: true } });
  // Aucun transcodage : les octets validés sont copiés tels quels dans la bibliothèque.
  const source = createReadStream(input.path);
  try {
    await storage.put(objectKey, source, input.mimeType, input.sizeBytes);
  } finally {
    source.destroy();
  }
  return db.nodeFriendsMedia.update({ where: { id }, data: { ready: true }, select: { id: true } });
}
