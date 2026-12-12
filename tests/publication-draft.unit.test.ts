import { describe, expect, it } from "vitest";
import { parseDraftInput, parseDraftRevision, reorderMedia } from "../app/publications/draft";

import { maxAttachments, mediaSelectionError } from "../app/publications/media";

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
    expect(parseDraftInput(submission(ids))).toEqual({ id: null, body: "", audience: "PUBLIC", mediaIds: ids, groupId: null });
  });
  it("refuse plus de douze références, les doublons et les identifiants invalides", () => {
    const ids = Array.from({ length: maxAttachments }, (_, i) => id(i + 1));
    expect(parseDraftInput(submission(ids))?.mediaIds).toHaveLength(12);
    expect(parseDraftInput(submission([...ids, id(13)]))).toBeNull();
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

  it("applique les plafonds distincts du mixte et garde un Short seul", () => {
    const photos = Array.from({ length: 10 }, () => "PHOTO" as const);
    expect(mediaSelectionError([...photos, "MUSIC", "VIDEO"])).toBeNull();
    expect(mediaSelectionError([...photos, "PHOTO"])).toContain("10 photos");
    expect(mediaSelectionError(["PHOTO", "MUSIC", "MUSIC"])).toContain("seule piste");
    expect(mediaSelectionError(["VIDEO", "MUSIC", "VIDEO"])).toContain("vidéo classique");
    expect(mediaSelectionError(["SHORT"])).toBeNull();
    expect(mediaSelectionError(["SHORT", "PHOTO"])).toContain("seul média");
    expect(mediaSelectionError(["SHORT", "SHORT"])).toContain("seul média");
  });
});

it("impose l’audience du groupe et ignore un choix Public soumis côté client", () => {
  const groupId = id(20);
  expect(parseDraftInput(submission([], "Texte du groupe", "PUBLIC"), groupId)).toMatchObject({ audience: "FRIENDS", groupId });
  expect(parseDraftInput(submission([], "Texte du groupe", "PUBLIC"), "../groupe")).toBeNull();
});

it("n’accepte qu’une seule révision de brouillon au format UTC canonique", () => {
  const values = new FormData();
  expect(parseDraftRevision(values)).toBeNull();
  values.set("revision", "2026-02-31T12:00:00.000Z");
  expect(parseDraftRevision(values)).toBeNull();
  values.set("revision", "2026-02-28T12:00:00.000Z");
  expect(parseDraftRevision(values)?.toISOString()).toBe("2026-02-28T12:00:00.000Z");
  values.append("revision", "2026-02-28T12:00:01.000Z");
  expect(parseDraftRevision(values)).toBeNull();
});
