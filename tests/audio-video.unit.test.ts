import { describe, expect, it } from "vitest";
import { classifyAudioVideo, uploadKind, uploadKinds, type ProbeResult } from "../app/media/audio-video";
import { MediaUploadInvalid, withValidatedAudioVideo } from "../app/media/audio-video.server";
import { mediaRange } from "../app/media/range";

const iso = (duration: string, streams: ProbeResult["streams"]): ProbeResult => ({
  format: { duration, tags: { major_brand: "isom", compatible_brands: "isommp42" } },
  streams,
});
const aac = { codec_type: "audio", codec_name: "aac" };
const h264 = { codec_type: "video", codec_name: "h264", width: 720, height: 1280 };

describe("Validation MP3, AAC et H.264 sans conversion", () => {
  it("applique les plafonds inclusifs de durée et de poids", () => {
    expect(Object.values(uploadKinds).map(x => [x.bytes, x.seconds])).toEqual([[50_000_000, 600], [250_000_000, 300], [150_000_000, 90]]);
    expect(classifyAudioVideo("musique", "mp4", iso("600", [aac]))).toBe("audio/mp4");
    expect(classifyAudioVideo("musique", "mp4", iso("600.001", [aac]))).toBeNull();
    expect(classifyAudioVideo("video", "mp4", iso("300", [h264, aac]))).toBe("video/mp4");
    expect(classifyAudioVideo("video", "mp4", iso("300.001", [h264, aac]))).toBeNull();
    expect(classifyAudioVideo("short", "mp4", iso("90", [h264]))).toBe("video/mp4");
    expect(classifyAudioVideo("short", "mp4", iso("90.001", [h264]))).toBeNull();
  });
  it.each(["musique", "video", "short"] as const)("refuse une longueur %s supérieure au plafond avant la lecture", async kind => {
    let pulled = false;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) { pulled = true; controller.close(); },
    }, { highWaterMark: 0 });
    const options = { method: "POST", body, duplex: "half" as const, headers: {
      "Content-Type": "application/octet-stream", "Content-Length": String(uploadKinds[kind].bytes + 1),
    } };
    let saved = false;
    await expect(withValidatedAudioVideo(new Request("https://nodefriends.example/import", options), kind, async () => {
      saved = true;
    })).rejects.toBeInstanceOf(MediaUploadInvalid);
    expect(pulled).toBe(false);
    expect(saved).toBe(false);
  });

  it("contrôle le conteneur et les pistes, pas l’extension", () => {
    const mp3 = { ...aac, codec_name: "mp3" };
    expect(classifyAudioVideo("musique", "mp3", { format: { duration: "1" }, streams: [mp3] })).toBe("audio/mpeg");
    expect(classifyAudioVideo("musique", "mp4", iso("1", [mp3]))).toBeNull();
    expect(classifyAudioVideo("musique", "mp4", iso("1", [aac, h264]))).toBeNull();
    expect(classifyAudioVideo("video", "mp4", iso("1", [{ ...h264, codec_name: "hevc" }]))).toBeNull();
    expect(classifyAudioVideo("video", "mp4", iso("1", [h264, mp3]))).toBeNull();
    expect(classifyAudioVideo("video", "mp4", { format: { duration: "1", tags: { major_brand: "qt  " } }, streams: [h264] })).toBeNull();
  });
  it("lit les dimensions d’affichage d’un Short et prend en compte rotation et taille des pixels", () => {
    const landscape = { ...h264, width: 1280, height: 720 };
    expect(classifyAudioVideo("short", "mp4", iso("1", [landscape]))).toBeNull();
    expect(classifyAudioVideo("short", "mp4", iso("1", [{ ...landscape, side_data_list: [{ rotation: -90 }] }]))).toBe("video/mp4");
    expect(classifyAudioVideo("short", "mp4", iso("1", [{ ...h264, sample_aspect_ratio: "2:1" }]))).toBeNull();
    expect(classifyAudioVideo("short", "mp4", iso("1", [{ ...h264, sample_aspect_ratio: "1:1" }]))).toBe("video/mp4");
    expect(uploadKind("constructor")).toBeNull();
  });
});

describe("Plages d’octets pour la lecture privée", () => {
  it("accepte les plages simples, ouvertes et suffixes", () => {
    expect(mediaRange(null, 10)).toBeNull();
    expect(mediaRange("bytes=1-3", 10)).toEqual({ start: 1, end: 3 });
    expect(mediaRange("bytes=3-", 10)).toEqual({ start: 3, end: 9 });
    expect(mediaRange("bytes=-3", 10)).toEqual({ start: 7, end: 9 });
    expect(mediaRange("bytes=7-1000", 10)).toEqual({ start: 7, end: 9 });
  });
  it("rejette les demandes multiples et les plages insatisfaisables", () => {
    for (const invalid of ["bytes=-0", "bytes=10-", "bytes=7-6", "bytes=1-2,3-4", "bytes=-", "octets=0-1"]) {
      expect(mediaRange(invalid, 10)).toBe("invalid");
    }
  });
});
