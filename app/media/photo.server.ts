import sharp from "sharp";

// 10 Mo = 10 000 000 octets, sans compter l’enveloppe HTTP.
export const maxPhotoBytes = 10_000_000;
const maxSingleUploadBody = maxPhotoBytes + 16_384;
const formats: Record<string, string> = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function inspectPhoto(file: unknown) {
  if (!(file instanceof File) || file.size === 0 || file.size > maxPhotoBytes) return null;
  try {
    const body = Buffer.from(await file.arrayBuffer());
    const image = sharp(body, { failOn: "warning", limitInputPixels: 40_000_000 }).timeout({ seconds: 60 });
    const details = await image.metadata();
    const mimeType = details.format && Object.hasOwn(formats, details.format) ? formats[details.format] : null;
    if (!mimeType || !details.width || !details.height) return null;
    // Vérifie la décodabilité sans remplacer l’original stocké dans la bibliothèque privée.
    await image.stats();
    const fileName = file.name.replace(/[\u0000-\u001f\u007f]/g, "").trim() || "Photo";
    return { body, mimeType, fileName, sizeBytes: file.size };
  } catch {
    return null;
  }
}

export async function boundedPhotoForm(request: Request) {
  if (!request.body || !request.headers.get("content-type")?.startsWith("multipart/form-data;")) return null;
  const length = request.headers.get("content-length");
  if (length && Number(length) > maxSingleUploadBody) return null;
  let received = 0;
  const bounded = request.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      received += chunk.byteLength;
      if (received > maxSingleUploadBody) controller.error(new Error("Le corps du téléversement est trop gros."));
      else controller.enqueue(chunk);
    },
  }));
  try {
    // Node attend duplex: half lorsqu’un flux est donné à Request.
    const options = { method: "POST", headers: request.headers, body: bounded, duplex: "half" as const };
    return await new Request(request.url, options).formData();
  } catch {
    return null;
  }
}

export async function singlePhotoForm(request: Request) {
  const files = (await boundedPhotoForm(request))?.getAll("photo");
  return files?.length === 1 ? files[0] : null;
}
