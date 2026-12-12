import { randomUUID } from "node:crypto";
import { mkdir, mkdtemp, readdir, rm, stat, utimes } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Prisma, PrismaClient } from "../generated/prisma/client";
import { configuredMediaStorage } from "../media/storage.server";
import { assembleArchive } from "./prepare.server";
import { messengerExportSource } from "./source-messenger.server";

export const exportTtlMs = 24 * 60 * 60 * 1000;
const leaseMs = 2 * 60 * 1000;
const intervalMs = 30_000;
const prefix = "nodefriends/export/";
const workRoot = join(tmpdir(), "nodefriends-private-exports");
type Storage = NonNullable<ReturnType<typeof configuredMediaStorage>>;
type Credentials = (owner: string, sessionHash: string) => Promise<string | null>;

export async function requestExport(db: Prisma.TransactionClient, owner: string, sessionHash: string) {
  const id = randomUUID();
  await db.$executeRaw`
    INSERT INTO nodefriends_exports (id, user_id, session_hash, state)
    VALUES (${id}::uuid, ${owner}::uuid, ${sessionHash}, 'QUEUED')
    ON CONFLICT (user_id) DO UPDATE SET id = EXCLUDED.id, session_hash = EXCLUDED.session_hash,
      state = 'QUEUED', requested_at = CURRENT_TIMESTAMP, lease_id = NULL, lease_until = NULL,
      ready_at = NULL, expires_at = NULL, object_key = NULL, size_bytes = NULL, messenger_reason = NULL
    WHERE nodefriends_exports.state IN ('FAILED', 'EXPIRED') AND nodefriends_exports.object_key IS NULL
  `;
}

export async function readExportStatus(db: PrismaClient, owner: string, now = new Date()) {
  const entry = await db.nodeFriendsExport.findUnique({
    where: { userId: owner },
    select: { id: true, state: true, expiresAt: true, messengerReason: true, objectKey: true },
  });
  if (!entry) return null;
  const state = entry.state === "READY" && (!entry.expiresAt || entry.expiresAt <= now) ? "EXPIRED" : entry.state;
  return {
    id: entry.id, state, expiresAt: entry.expiresAt?.toISOString() ?? null,
    messengerReason: state === "READY" ? entry.messengerReason : null,
    canRequest: (state === "FAILED" || state === "EXPIRED") && entry.objectKey === null,
  };
}

export async function purgeExpiredExports(db: PrismaClient, storage: Pick<Storage, "deleteExport">, now = new Date()) {
  await db.nodeFriendsExport.updateMany({
    where: { state: "PROCESSING", leaseUntil: { lte: now } },
    data: { state: "FAILED", sessionHash: null, leaseUntil: null, leaseId: null },
  });
  await db.nodeFriendsExport.updateMany({
    where: { state: "READY", expiresAt: { lte: now } },
    data: { state: "EXPIRED", sizeBytes: null, messengerReason: null },
  });
  const expired = await db.nodeFriendsExport.findMany({
    where: { state: { in: ["EXPIRED", "FAILED"] }, objectKey: { not: null } },
    take: 20, orderBy: { requestedAt: "asc" }, select: { id: true, objectKey: true },
  });
  await Promise.all(expired.map(async entry => {
    const key = entry.objectKey!;
    if (!key.startsWith(prefix + entry.id + "/")) return;
    try {
      await storage.deleteExport(key);
      await db.nodeFriendsExport.updateMany({
        where: { id: entry.id, objectKey: key, state: { in: ["EXPIRED", "FAILED"] } }, data: { objectKey: null },
      });
    } catch { /* Toute archive expirée reste inaccessible ; la suppression sera réessayée. */ }
  }));
}

async function claimExport(db: PrismaClient) {
  return db.$transaction(async tx => {
    const [job] = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM nodefriends_exports WHERE state = 'QUEUED'
      ORDER BY requested_at, id LIMIT 1 FOR UPDATE SKIP LOCKED
    `;
    if (!job) return null;
    const leaseId = randomUUID();
    return tx.nodeFriendsExport.update({
      where: { id: job.id },
      data: { state: "PROCESSING", leaseId, leaseUntil: new Date(Date.now() + leaseMs),
        objectKey: prefix + job.id + "/" + leaseId + ".zip" },
    });
  });
}

async function cleanupTemporaryFolders() {
  const entries = await readdir(workRoot, { withFileTypes: true }).catch(() => []);
  await Promise.all(entries.filter(e => e.isDirectory() && /^job-[A-Za-z0-9]{6}$/.test(e.name)).map(async entry => {
    const path = join(workRoot, entry.name);
    try {
      const info = await stat(path);
      if (Date.now() - info.mtimeMs > exportTtlMs) await rm(path, { recursive: true, force: true });
    } catch { /* Un autre processus a pu nettoyer ce dossier. */ }
  }));
}

async function buildNext(db: PrismaClient, storage: Storage, base: URL, credentials: Credentials) {
  const job = await claimExport(db);
  if (!job || !job.objectKey || !job.leaseId) return false;
  const owner = job.userId, objectKey = job.objectKey;
  const lease = { id: job.id, leaseId: job.leaseId, state: "PROCESSING" as const };
  const controller = new AbortController();
  const { signal } = controller;
  let folder: string | undefined, beating = false;
  const heartbeat = setInterval(async () => {
    if (beating || signal.aborted) return;
    beating = true;
    try {
      const r = await db.nodeFriendsExport.updateMany({
        where: { ...lease, leaseUntil: { gt: new Date() } },
        data: { leaseUntil: new Date(Date.now() + leaseMs) },
      });
      if (!r.count) controller.abort();
      else if (folder) await utimes(folder, new Date(), new Date()).catch(() => {});
    } catch { controller.abort(); }
    finally { beating = false; }
  }, intervalMs);
  heartbeat.unref();
  try {
    if (!await db.nodeFriendsBetaInvite.findUnique({ where: { userId: owner }, select: { userId: true } }))
      throw new Error("Titulaire de l’export devenu indisponible.");
    await mkdir(workRoot, { recursive: true, mode: 0o700 });
    folder = await mkdtemp(join(workRoot, "job-"));
    const messenger = messengerExportSource(base, () => job.sessionHash ? credentials(owner, job.sessionHash) : Promise.resolve(null), signal);
    const { archivePath, size, messengerReason } = await assembleArchive(folder, { db, owner, storage, messenger, signal }, job.requestedAt);
    signal.throwIfAborted();
    await storage.putExport(objectKey, archivePath, size, signal);
    signal.throwIfAborted();
    const readyAt = new Date();
    const result = await db.nodeFriendsExport.updateMany({
      where: { ...lease, leaseUntil: { gt: readyAt } },
      data: { state: "READY", readyAt, expiresAt: new Date(readyAt.getTime() + exportTtlMs),
        sizeBytes: BigInt(size), messengerReason, sessionHash: null, leaseId: null, leaseUntil: null },
    });
    if (!result.count) throw new Error("Préparation interrompue.");
  } catch {
    // Si la publication a abouti malgré une réponse perdue, elle n’est ni écrasée ni supprimée.
    await db.nodeFriendsExport.updateMany({
      where: lease, data: { state: "FAILED", sessionHash: null, leaseUntil: null, leaseId: null },
    }).catch(() => {});
    const row = await db.nodeFriendsExport.findUnique({ where: { id: job.id }, select: { state: true, objectKey: true } }).catch(() => undefined);
    if (row !== undefined && (!row || row.state === "FAILED" || row.objectKey !== objectKey)) {
      try {
        await storage.deleteExport(objectKey);
        await db.nodeFriendsExport.updateMany({
          where: { id: job.id, objectKey, state: "FAILED" }, data: { objectKey: null },
        });
      } catch { /* Le passage de maintenance reprend un objet encore référencé. */ }
    }
  } finally {
    clearInterval(heartbeat);
    if (folder) await rm(folder, { recursive: true, force: true }).catch(() => {});
  }
  return true;
}

let wake: (() => void) | undefined;
export function wakeExports() { wake?.(); }
export function startExportWorker(db: PrismaClient, base: URL, credentials: Credentials) {
  if (wake || process.env.NODE_ENV === "test") return;
  let running = false, requested = false;
  const tick = async () => {
    if (running) { requested = true; return; }
    running = true;
    let more = false;
    try {
      const storage = configuredMediaStorage();
      if (!storage) return;
      await purgeExpiredExports(db, storage);
      await cleanupTemporaryFolders();
      more = await buildNext(db, storage, base, credentials);
    } catch { console.warn("Maintenance des exports NodeFriends indisponible ; nouvel essai prévu."); }
    finally {
      running = false;
      if (more || requested) { requested = false; setImmediate(() => void tick()).unref(); }
    }
  };
  wake = () => { void tick(); };
  setInterval(wake, intervalMs).unref();
  wake();
}
