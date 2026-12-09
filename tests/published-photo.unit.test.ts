import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { isPhotoMime, makePublishedPhoto } from "../app/media/published-photo.server";

describe("Copie de publication sans métadonnées", () => {
  it("applique l’orientation aux pixels et retire l’EXIF sans changer l’original", async () => {
    const input = await sharp({ create: { width: 20, height: 11, channels: 3, background: "blue" } }).jpeg()
      .withMetadata({ orientation: 6 }).withExifMerge({ IFD3: { GPSLatitudeRef: "S", GPSLatitude: "2/1 3/1 4/1" } }).toBuffer();
    const previous = Buffer.from(input);
    const copy = await makePublishedPhoto(input, "image/jpeg");
    const result = await sharp(copy).metadata();
    expect(result).toMatchObject({ format: "jpeg", width: 11, height: 20 });
    expect(result.exif).toBeUndefined();
    expect(result.orientation).toBeUndefined();
    expect(input).toEqual(previous);
  });

  it("ne transmet pas un fichier dont le contenu diffère du type enregistré", async () => {
    const input = await sharp({ create: { width: 3, height: 3, channels: 3, background: "#ffffff" } }).png().toBuffer();
    await expect(makePublishedPhoto(input, "image/jpeg")).rejects.toThrow();
    expect(isPhotoMime("image/svg+xml")).toBe(false);
  });
});
