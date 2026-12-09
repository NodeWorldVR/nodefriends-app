import { GetObjectCommand, PutObjectCommand, S3Client, S3ServiceException } from "@aws-sdk/client-s3";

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
    put(key: string, body: Buffer, contentType: string) {
      return client.send(new PutObjectCommand({
        Bucket: settings.bucket, Key: key, Body: body, ContentType: contentType, CacheControl: "private, no-store",
      }));
    },
    async read(key: string) {
      try {
        const object = await client.send(new GetObjectCommand({ Bucket: settings.bucket, Key: key }));
        return object.Body ? { body: object.Body.transformToWebStream(), length: object.ContentLength } : null;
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
