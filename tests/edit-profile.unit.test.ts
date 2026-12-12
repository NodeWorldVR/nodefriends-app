import { describe, expect, it } from "vitest";
import { parseProfileEdit } from "../app/profiles/edit";

const input = (choice = "keep") => {
  const values = new FormData();
  values.set("displayName", "  Alice  ");
  values.set("bio", " Un texte ");
  values.set("city", "");
  values.set("interests", "VR\r\n\nJeux, rétro");
  values.set("coverAction", choice);
  return values;
};

describe("T-10.03 · Édition du profil", () => {
  it("n’accepte que les champs locaux et les laisse facultatifs", () => {
    const form = input();
    form.set("username", "ne-pas-synchroniser");
    form.set("createdAt", "2000-01-01");
    expect(parseProfileEdit(form)).toEqual({ fields: {
      displayName: "Alice", bio: "Un texte", city: null, interests: ["VR", "Jeux, rétro"],
    }, cover: { kind: "keep" } });
  });
  it("refuse les champs ambigus et garde le texte en cas de choix de fichier incomplet", () => {
    const form = input();
    form.append("bio", "un autre");
    expect(parseProfileEdit(form)).toMatchObject({ error: expect.any(String) });
    expect(parseProfileEdit(input("upload"))).toMatchObject({ error: expect.any(String), fields: { bio: "Un texte" } });
  });
  it("distingue retrait, sélection dans la bibliothèque et import", () => {
    expect(parseProfileEdit(input("remove"))).toMatchObject({ cover: { kind: "remove" } });
    const library = input("library");
    library.set("photoId", "b45dd1f4-8e4a-4aeb-87a5-05fbc4616802");
    expect(parseProfileEdit(library)).toMatchObject({ cover: { kind: "library", id: library.get("photoId") } });
    const upload = input("upload");
    upload.set("cover", new File(["photo"], "photo.png"));
    expect(parseProfileEdit(upload)).toMatchObject({ cover: { kind: "upload", file: expect.any(File) } });
  });
});
