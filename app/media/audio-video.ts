export const uploadKinds = {
  musique: {
    label: "Musique", kind: "MUSIC", bytes: 50_000_000, seconds: 600, accept: "audio/mpeg,audio/mp4,.mp3,.m4a",
    help: "MP3 ou M4A/AAC, 10 min et 50 Mo maximum.",
  },
  video: {
    label: "Vidéo classique", kind: "VIDEO", bytes: 250_000_000, seconds: 300, accept: "video/mp4,.mp4",
    help: "MP4/H.264 (AAC si son), 5 min et 250 Mo maximum.",
  },
  short: {
    label: "Short", kind: "SHORT", bytes: 150_000_000, seconds: 90, accept: "video/mp4,.mp4",
    help: "MP4/H.264 (AAC si son), vertical 9:16, 90 s et 150 Mo maximum.",
  },
} as const;

export type UploadKind = keyof typeof uploadKinds;
export type AvMime = "audio/mpeg" | "audio/mp4" | "video/mp4";

export function uploadKind(value: string | null): UploadKind | null {
  return value !== null && Object.hasOwn(uploadKinds, value) ? value as UploadKind : null;
}

type ProbeStream = {
  codec_type?: string;
  codec_name?: string;
  width?: number;
  height?: number;
  sample_aspect_ratio?: string;
  disposition?: { attached_pic?: number };
  side_data_list?: { rotation?: number }[];
};

export type ProbeResult = {
  format?: { duration?: string; tags?: { major_brand?: string; compatible_brands?: string } };
  streams?: ProbeStream[];
};

function isVertical916(track: ProbeStream) {
  const { width, height } = track;
  if (!width || !height || !Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0) return false;
  const rawAspect = track.sample_aspect_ratio;
  const ratio = !rawAspect || rawAspect === "N/A" || rawAspect === "0:1" ? ["1", "1"] : rawAspect.split(":");
  const [aspectW, aspectH] = ratio.map(Number);
  if (ratio.length !== 2 || !Number.isSafeInteger(aspectW) || !Number.isSafeInteger(aspectH) || aspectW < 1 || aspectH < 1) return false;
  const rawRotation = track.side_data_list?.find(data => data.rotation !== undefined)?.rotation ?? 0;
  if (!Number.isSafeInteger(rawRotation) || rawRotation % 90 !== 0) return false;
  const displayW = BigInt(width) * BigInt(aspectW);
  const displayH = BigInt(height) * BigInt(aspectH);
  return rawRotation % 180 === 0 ? displayW * 16n === displayH * 9n : displayH * 16n === displayW * 9n;
}

export function classifyAudioVideo(kind: UploadKind, container: "mp3" | "mp4", result: ProbeResult): AvMime | null {
  const duration = Number(result.format?.duration);
  if (!Number.isFinite(duration) || duration <= 0 || duration > uploadKinds[kind].seconds || !Array.isArray(result.streams)) return null;
  const audio = result.streams.filter(track => track.codec_type === "audio");
  const video = result.streams.filter(track => track.codec_type === "video" && track.disposition?.attached_pic !== 1);
  if (container === "mp4") {
    const tags = result.format?.tags;
    const brands = [tags?.major_brand, ...(tags?.compatible_brands?.match(/.{4}/g) ?? [])];
    if (tags?.major_brand === "qt  " || !brands.some(brand => brand !== undefined && /^(?:isom|iso[0-9]|mp4[12]|M4A |avc1|dash)$/.test(brand))) return null;
  }
  if (kind === "musique") {
    if (video.length || !audio.length || audio.some(track => track.codec_name !== (container === "mp3" ? "mp3" : "aac"))) return null;
    return container === "mp3" ? "audio/mpeg" : "audio/mp4";
  }
  if (container !== "mp4" || video.length !== 1 || video[0].codec_name !== "h264" || audio.some(track => track.codec_name !== "aac")) return null;
  return kind !== "short" || isVertical916(video[0]) ? "video/mp4" : null;
}
