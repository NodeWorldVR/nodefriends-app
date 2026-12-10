import { describe, expect, it } from "vitest";
import { previewDatabaseUrl, previewImageKey, publicationSignInHref, publicationTime } from "../app/publication-preview-model";

describe("publication de test", () => {
  const date = "2026-12-08T07:00:00.000Z";
  const now = Date.parse(date);
  it("affiche un libellé de date stable entre SSR et hydratation", () => {
    expect(publicationTime(date, now)).toBe("À l’instant");
    expect(publicationTime(date, now + 120_000)).toBe("il y a 2 minutes");
    expect(publicationTime(date, now + 7_200_000)).toBe("il y a 2 heures");
  });
  it("limite l’image à la ressource de démonstration et accepte un post texte", () => {
    expect(previewImageKey("lisbonne")).toBe("lisbonne");
    expect(previewImageKey(null)).toBeNull();
    expect(previewImageKey("https://example.com/image.jpg")).toBeNull();
  });
});

it("n’active l’aperçu que sur la base locale dédiée", () => {
  const local = "postgresql://dev@127.0.0.1:5432/nodefriends_preview";
  expect(previewDatabaseUrl(local)).toBe(local);
  for (const value of [
    undefined,
    "incorrect",
    "postgresql://dev@db.example/nodefriends_preview",
    "postgresql://dev@localhost/nodefriends",
    local + "?host=db.example",
    "https://127.0.0.1/nodefriends_preview",
  ]) expect(previewDatabaseUrl(value)).toBeNull();
});

it("retient le chemin local du détail pour la connexion", () => {
  const relative = new URL(publicationSignInHref("ancienne-reference", true), "https://nodefriends.example");
  expect(relative.pathname).toBe("/auth/start");
  expect(relative.searchParams.get("next")).toBe("/publications/ancienne-reference");
  expect(publicationSignInHref("//un-autre-site.example", true)).toBe("/auth/start");
  expect(new URL(publicationSignInHref("ancienne-reference", false)).protocol).toBe("https:");
});
