import { describe, expect, it } from "vitest";
import { mayReadProfileDetails, publicAvatarUrl, publicProfileId, publicProfileView } from "../app/profiles/public-profile";

describe("T-18.01 · Projection publique minimale", () => {
  it("n’expose que le nom d’affichage, le pseudo et l’avatar", () => {
    const source = { username: "alice", avatarUrl: "https://avatars.example/alice.webp", cover: "privée", email: "secret" };
    expect(publicProfileView(source, "Alice locale")).toEqual({
      displayName: "Alice locale", username: "alice", avatar: source.avatarUrl,
    });
    expect(publicProfileView(source, "")).toMatchObject({ displayName: "alice" });
  });
  it("rejette les URL temporaires ou munies d’identifiants", () => {
    for (const raw of ["http://image.example/a.png", "https://image.example/a.png?token=privé",
      "https://image.example/a.png#cle", "https://user@image.example/a.png", "javascript:void(0)"]) {
      expect(publicAvatarUrl(raw)).toBeNull();
    }
  });
  it("ne considère qu’un ami confirmé comme lecteur du profil détaillé tiers", () => {
    expect(mayReadProfileDetails("friend", false)).toBe(true);
    expect(mayReadProfileDetails("friend", true)).toBe(false);
    expect(mayReadProfileDetails("friend", null)).toBe(false);
    for (const right of ["author", "guest", "other", "blocked", "unverified"] as const) {
      expect(mayReadProfileDetails(right, false)).toBe(false);
    }
  });
  it("reconnaît seulement la route UUID canonique", () => {
    const id = "ba63ead5-0798-444c-b4b2-fda4be556f16";
    expect(publicProfileId("/profils/" + id.toUpperCase())).toBe(id);
    expect(publicProfileId("/profils/" + id + "/couverture")).toBeNull();
    expect(publicProfileId("/profils/alice")).toBeNull();
  });
});
