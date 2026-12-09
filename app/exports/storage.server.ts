import { createReadStream } from "node:fs";
import {
  AbortMultipartUploadCommand, CompleteMultipartUploadCommand, CreateMultipartUploadCommand,
  DeleteObjectCommand, ListObjectVersionsCommand, UploadPartCommand, type CompletedPart, type S3Client,
} from "@aws-sdk/client-s3";

const putThreshold = 64 * 1024 * 1024;
export const exportUploadThreshold = putThreshold;
export async function uploadLargeExport(client: S3Client, bucket: string, key: string, path: string, size: number, signal: AbortSignal) {
  const partLimit = 10_000;
  const partSize = Math.max(8 * 1024 * 1024, Math.ceil(size / partLimit));
  if (partSize > 5 * 1024 * 1024 * 1024) throw new Error("Archive trop grande pour le stockage.");
  const { UploadId } = await client.send(new CreateMultipartUploadCommand({
    Bucket: bucket, Key: key, ContentType: "application/zip", CacheControl: "private, no-store",
  }), { abortSignal: signal });
  if (!UploadId) throw new Error("Chargement de l’archive non confirmé.");
  try {
    const parts: CompletedPart[] = [];
    for (let start = 0; start < size; start += partSize) {
      signal.throwIfAborted();
      const last = Math.min(start + partSize, size) - 1;
      const body = createReadStream(path, { start, end: last, signal });
      try {
        const part = await client.send(new UploadPartCommand({
          Bucket: bucket, Key: key, UploadId, PartNumber: parts.length + 1,
          Body: body, ContentLength: last - start + 1,
        }), { abortSignal: signal });
        if (!part.ETag) throw new Error("Partie de l’archive non confirmée.");
        parts.push({ ETag: part.ETag, PartNumber: parts.length + 1 });
      } finally { body.destroy(); }
    }
    await client.send(new CompleteMultipartUploadCommand({
      Bucket: bucket, Key: key, UploadId, MultipartUpload: { Parts: parts },
    }), { abortSignal: signal });
  } catch (issue) {
    try { await client.send(new AbortMultipartUploadCommand({ Bucket: bucket, Key: key, UploadId }), { abortSignal: AbortSignal.timeout(10_000) }); }
    catch { /* La politique de purge multipart du bucket reste nécessaire en cas d’arrêt brutal ou panne de stockage. */ }
    throw issue;
  }
}
export async function purgeExportObject(client: S3Client, bucket: string, key: string) {
  const options = { abortSignal: AbortSignal.timeout(15_000) };
  const removed = await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }), options);
  // Un simple marqueur ne supprime pas les octets d’un bucket versionné.
  if (!removed.DeleteMarker) return;
  let KeyMarker: string | undefined, VersionIdMarker: string | undefined;
  do {
    const page = await client.send(new ListObjectVersionsCommand({ Bucket: bucket, Prefix: key, KeyMarker, VersionIdMarker }), options);
    for (const version of [...(page.Versions ?? []), ...(page.DeleteMarkers ?? [])]) {
      if (version.Key === key && version.VersionId) {
        await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key, VersionId: version.VersionId }), options);
      }
    }
    if (!page.IsTruncated) return;
    if (!page.NextKeyMarker || (page.NextKeyMarker === KeyMarker && page.NextVersionIdMarker === VersionIdMarker))
      throw new Error("Liste de versions d’archive incomplète.");
    KeyMarker = page.NextKeyMarker;
    VersionIdMarker = page.NextVersionIdMarker;
  } while (KeyMarker);
}
