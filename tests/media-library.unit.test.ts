import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { inspectPhoto, maxPhotoBytes, singlePhotoForm } from "../app/media/photo.server";
import { mediaStorageSettings } from "../app/media/storage.server";

const pixel = { create: { width: 3, height: 3, channels: 3 as const, background: "#2266ff" } };

describe("Bibliothèque privée : formats et configuration", () => {
  it.each([["jpeg", "image/jpeg"], ["png", "image/png"], ["webp", "image/webp"]] as const)(
    "reconnaît %s d’après le fichier et ne change pas l’original", async (format, mimeType) => {
      const expected = await sharp(pixel).toFormat(format).toBuffer();
      const input = new File([new Uint8Array(expected)], "test", { type: "application/octet-stream" });
      const photo = await inspectPhoto(input);
      expect(photo).toEqual({ body: expected, mimeType, fileName: "test", sizeBytes: expected.byteLength });
    },
  );

  it("refuse un fichier non reconnu, vide ou au-delà de 10 Mo", async () => {
    await expect(inspectPhoto(new File(["pas une image"], "photo.png", { type: "image/png" }))).resolves.toBeNull();
    await expect(inspectPhoto(new File([], "vide.jpg"))).resolves.toBeNull();
    await expect(inspectPhoto(new File([new Uint8Array(maxPhotoBytes + 1)], "trop.jpg"))).resolves.toBeNull();
  });

  it("accepte un JPEG valide à 10 000 000 octets et refuse un octet de plus", async () => {
    const jpeg = await sharp(pixel).jpeg().toBuffer();
    const exactly = new Uint8Array(10_000_000);
    exactly.set(jpeg);
    await expect(inspectPhoto(new File([exactly], "limite.jpg"))).resolves.toMatchObject({
      sizeBytes: 10_000_000, mimeType: "image/jpeg",
    });
    await expect(inspectPhoto(new File([exactly, new Uint8Array(1)], "trop.jpg"))).resolves.toBeNull();
  });

  it("lit une seule photo et refuse plusieurs fichiers sur le formulaire unitaire", async () => {
    const form = new FormData();
    form.append("photo", new File(["photo"], "photo.png"));
    const request = () => new Request("https://nodefriends.example/bibliotheque-medias", { method: "POST", body: form });
    expect(await singlePhotoForm(request())).toMatchObject({ name: "photo.png" });
    form.append("photo", new File(["autre"], "autre.png"));
    expect(await singlePhotoForm(request())).toBeNull();
  });

  it("n’utilise aucun bucket par défaut et refuse HTTP hors boucle locale", () => {
    expect(mediaStorageSettings({})).toBeNull();
    const env = {
      NODEFRIENDS_MEDIA_S3_ENDPOINT: "http://objects.example",
      NODEFRIENDS_MEDIA_S3_BUCKET: "test",
      NODEFRIENDS_MEDIA_S3_REGION: "auto",
      NODEFRIENDS_MEDIA_S3_ACCESS_KEY_ID: "test-access",
      NODEFRIENDS_MEDIA_S3_SECRET_ACCESS_KEY: "test-secret",
    };
    expect(mediaStorageSettings(env)).toBeNull();
    expect(mediaStorageSettings({ ...env, NODEFRIENDS_MEDIA_S3_ENDPOINT: "http://127.0.0.1:9000" })?.bucket).toBe("test");
  });
});
