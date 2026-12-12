import { describe, expect, it } from "vitest";
import { canSeeRepost, newestFirst, parseRepostInput, publicationShareUrl } from "../app/publications/sharing";

const id = "11c9195a-2de4-4072-b83c-fc44b7d6a5a8";
describe("Partage de publications", () => {
  it("partage uniquement le lien de détail de l’original", () => {
    expect(publicationShareUrl("https://nodefriends.example/fil?mode=galerie", id)).toBe("https://nodefriends.example/publications/" + id);
    expect(publicationShareUrl("https://nodefriends.example", "../admin")).toBeNull();
  });
  it("permet un repartage sans texte ou avec texte, chacun associé à son envoi", () => {
    const form = new FormData();
    form.set("requestId", id); form.set("body", " ");
    expect(parseRepostInput(form)).toEqual({ requestId: id, body: "" });
    form.set("body", " Note à mes amis. ");
    expect(parseRepostInput(form)).toEqual({ requestId: id, body: "Note à mes amis." });
    form.delete("requestId");
    expect(parseRepostInput(form)).toBeNull();
  });
  it("exige le réseau du repartageur ET le droit sur l’original", () => {
    expect(canSeeRepost(true, "FRIENDS", "friend")).toBe(true);
    expect(canSeeRepost(true, "FRIENDS", "other")).toBe(false);
    expect(canSeeRepost(false, "PUBLIC", "other")).toBe(false);
    expect(canSeeRepost(true, "PUBLIC", "other")).toBe(true);
    expect(canSeeRepost(true, "PUBLIC", "blocked")).toBe(false);
    expect(canSeeRepost(true, "PUBLIC", "guest")).toBe(false);
  });
  it("ordonne repartages et posts par date, puis ID pour un curseur stable", () => {
    const earlier = { id: "c", createdAt: new Date(500) };
    const tie1 = { id: "a", createdAt: new Date(1000) };
    const tie2 = { id: "b", createdAt: new Date(1000) };
    expect([earlier, tie1, tie2].sort(newestFirst)).toEqual([tie2, tie1, earlier]);
  });
});
