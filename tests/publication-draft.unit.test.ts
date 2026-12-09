import { describe, expect, it } from "vitest";
import { maxDraftPhotos, parseDraftInput, reorderMedia } from "../app/publications/draft";

const id = (n: number) => "10000000-0000-4000-8000-" + n.toString(16).padStart(12, "0");

function submission(ids: string[], body = "", audience = "PUBLIC") {
  const form = new FormData();
  form.set("body", body);
  form.set("audience", audience);
  for (const media of ids) form.append("mediaId", media);
  return form;
}

describe("Brouillon privé et composition de photos", () => {
  it("conserve l’ordre, l’audience souhaitée et accepte un brouillon sans texte avec photos", () => {
    const ids = [id(3), id(1), id(2)];
    expect(parseDraftInput(submission(ids))).toEqual({ id: null, body: "", audience: "PUBLIC", mediaIds: ids });
  });
  it("accepte dix photos, pas onze, et refuse doublons et identifiants invalides", () => {
    const ids = Array.from({ length: maxDraftPhotos }, (_, i) => id(i + 1));
    expect(parseDraftInput(submission(ids))?.mediaIds).toHaveLength(10);
    expect(parseDraftInput(submission([...ids, id(11)]))).toBeNull();
    expect(parseDraftInput(submission([id(10), id(10).toUpperCase()]))).toBeNull();
    expect(parseDraftInput(submission(["x"]))).toBeNull();
  });
  it("refuse un brouillon vide ou une audience inconnue", () => {
    expect(parseDraftInput(submission([], "   "))).toBeNull();
    expect(parseDraftInput(submission([], "Texte", "UNKNOWN"))).toBeNull();
    expect(parseDraftInput(submission([], "Texte"))).not.toBeNull();
  });
  it("déplace une photo d’une position sans muter l’ordre précédent", () => {
    const ids = [id(1), id(2), id(3)];
    expect(reorderMedia(ids, id(3), -1)).toEqual([id(1), id(3), id(2)]);
    expect(reorderMedia(ids, id(1), 1)).toEqual([id(2), id(1), id(3)]);
    expect(reorderMedia(ids, id(1), -1)).toBe(ids);
    expect(ids).toEqual([id(1), id(2), id(3)]);
  });
});
