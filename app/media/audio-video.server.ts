import { execFile } from "node:child_process";
import { createWriteStream } from "node:fs";
import { mkdtemp, open, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
import { classifyAudioVideo, uploadKinds, type ProbeResult, type UploadKind } from "./audio-video";

const exec = promisify(execFile);
export class MediaUploadInvalid extends Error {}
export class MediaProbeUnavailable extends Error {}

function originalName(header: string | null) {
  if (!header) return "Média";
  try {
    return decodeURIComponent(header).replace(/[\u0000-\u001f\u007f]/g, "").trim() || "Média";
  } catch {
    return "Média";
  }
}

async function probe(path: string, kind: UploadKind, signal: AbortSignal) {
  const input = await open(path, "r");
  let header;
  try {
    header = Buffer.alloc(12);
    const { bytesRead } = await input.read(header);
    if (bytesRead < 4) throw new MediaUploadInvalid();
  } finally {
    await input.close();
  }
  const container = header.toString("ascii", 4, 8) === "ftyp" ? "mp4"
    : header.toString("ascii", 0, 3) === "ID3" || (header[0] === 255 && (header[1] & 224) === 224) ? "mp3" : null;
  if (!container) throw new MediaUploadInvalid();
  try {
    const streamEntries = "format=duration:format_tags=major_brand,compatible_brands:stream=codec_type,codec_name,width,height,sample_aspect_ratio:stream_disposition=attached_pic:stream_side_data=rotation";
    const { stdout } = await exec("ffprobe", [
      "-v", "error", "-protocol_whitelist", "file",
      "-f", container === "mp3" ? "mp3" : "mov",
      ...(container === "mp4" ? ["-enable_drefs", "0", "-use_absolute_path", "0"] : []),
      "-show_entries", streamEntries, "-of", "json", path,
    ], { timeout: 15_000, maxBuffer: 128_000, signal });
    const parsed = JSON.parse(stdout) as ProbeResult;
    const mimeType = classifyAudioVideo(kind, container, parsed);
    if (!mimeType) throw new MediaUploadInvalid();
    return mimeType;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") throw new MediaProbeUnavailable();
    throw new MediaUploadInvalid();
  }
}

export async function withValidatedAudioVideo<T>(request: Request, kind: UploadKind, save: (
  input: { path: string; mimeType: string; sizeBytes: number; fileName: string },
) => Promise<T>) {
  const { bytes } = uploadKinds[kind];
  const length = request.headers.get("content-length");
  if (!request.body || request.headers.get("content-type") !== "application/octet-stream" ||
      (length !== null && (!/^\d+$/.test(length) || Number(length) > bytes))) throw new MediaUploadInvalid();

  const dir = await mkdtemp(join(tmpdir(), "nodefriends-av-"));
  const path = join(dir, "upload");
  let sizeBytes = 0;
  try {
    const bounded = request.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        sizeBytes += chunk.byteLength;
        if (sizeBytes > bytes) controller.error(new MediaUploadInvalid());
        else controller.enqueue(chunk);
      },
    }));
    await pipeline(bounded, createWriteStream(path, { mode: 0o600, flags: "wx" }), { signal: request.signal });
    const mimeType = await probe(path, kind, request.signal);
    return await save({ path, mimeType, sizeBytes, fileName: originalName(request.headers.get("x-nodefriends-file")) });
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
}
