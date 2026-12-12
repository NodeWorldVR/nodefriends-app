import { createReadStream } from "node:fs";
import { exportUploadThreshold, purgeExportObject, uploadLargeExport } from "../exports/storage.server";
import type { Readable } from "node:stream";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client, S3ServiceException } from "@aws-sdk/client-s3";

export function mediaStorageSettings(env: NodeJS.ProcessEnv = process.env) {
  const values = {
    endpoint: env.NODEFRIENDS_MEDIA_S3_ENDPOINT?.trim(),
    bucket: env.NODEFRIENDS_MEDIA_S3_BUCKET?.trim(),
    region: env.NODEFRIENDS_MEDIA_S3_REGION?.trim(),
    accessKeyId: env.NODEFRIENDS_MEDIA_S3_ACCESS_KEY_ID?.trim(),
    secretAccessKey: env.NODEFRIENDS_MEDIA_S3_SECRET_ACCESS_KEY?.trim(),
  };
  const { endpoint, bucket, region, accessKeyId, secretAccessKey } = values;
  if (!endpoint || !bucket || !region || !accessKeyId || !secretAccessKey) return null;
  try {
    const url = new URL(endpoint);
    if (url.username || url.password || url.search || url.hash) return null;
    const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
    if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return null;
    return { endpoint: url.href, bucket, region, accessKeyId, secretAccessKey };
  } catch {
    return null;
  }
}

type Settings = NonNullable<ReturnType<typeof mediaStorageSettings>>;
let cached: ReturnType<typeof mediaStorage> | undefined;

export function mediaStorage(settings: Settings, client = new S3Client({
  endpoint: settings.endpoint,
  region: settings.region,
  credentials: { accessKeyId: settings.accessKeyId, secretAccessKey: settings.secretAccessKey },
  forcePathStyle: true,
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
})) {
  return {
    put(key: string, body: Buffer | Readable, contentType: string, length?: number) {
      return client.send(new PutObjectCommand({
        Bucket: settings.bucket, Key: key, Body: body, ContentType: contentType, CacheControl: "private, no-store",
        ...(length !== undefined ? { ContentLength: length } : {}),
      }));
    },
    async putExport(key: string, path: string, size: number, signal: AbortSignal) {
      if (size >= exportUploadThreshold) return uploadLargeExport(client, settings.bucket, key, path, size, signal);
      const body = createReadStream(path, { signal });
      try {
        await client.send(new PutObjectCommand({
          Bucket: settings.bucket, Key: key, Body: body, ContentType: "application/zip",
          CacheControl: "private, no-store", ContentLength: size,
        }), { abortSignal: signal });
      } finally { body.destroy(); }
    },
    async deleteProfileCover(key: string) {
      if (!/^nodefriends\/profils\/[a-f0-9-]{36}\/[a-f0-9-]{36}\.webp$/.test(key))
        throw new Error("Clé de couverture non valable.");
      await client.send(new DeleteObjectCommand({ Bucket: settings.bucket, Key: key }));
    },
    deleteExport(key: string) { return purgeExportObject(client, settings.bucket, key); },
    async read(key: string, range?: string, signal?: AbortSignal) {
      try {
        const object = await client.send(new GetObjectCommand({ Bucket: settings.bucket, Key: key, ...(range ? { Range: range } : {}) }), { abortSignal: signal });
        return object.Body ? { body: object.Body.transformToWebStream(), length: object.ContentLength, contentRange: object.ContentRange } : null;
      } catch (error) {
        if (error instanceof S3ServiceException && error.$metadata.httpStatusCode === 404) return null;
        throw error;
      }
    },
  };
}

export function configuredMediaStorage() {
  const settings = mediaStorageSettings();
  return settings ? (cached ??= mediaStorage(settings)) : null;
}
