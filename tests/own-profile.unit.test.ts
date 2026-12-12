import { describe, expect, it } from "vitest";
import { ownProfileView, parseOwnIdentity, parseMembershipDate, profileCoverKey } from "../app/profiles/own-profile";

const viewer = "37c73488-42ef-48dd-a3e0-afd0ccbd7f2a";
const photo = "075b6ae7-359f-4fe9-816c-c48e1d3d74a4.webp";
const key = "nodefriends/profils/" + viewer + "/" + photo;
const api = new URL("https://nodeworld.example/");
describe("données réservées au profil personnel", () => {
  it("projette uniquement le pseudo et l’avatar reçu pour le bon compte", () => {
    const data = { user: { id: viewer, username: "Ami", profileImageUrl: "/photos/abc", email: "privé@example.invalid" } };
    expect(parseOwnIdentity(data, viewer, api)).toEqual({ username: "Ami", avatar: api.href + "photos/abc" });
    expect(parseOwnIdentity(data, "tiers", api)).toBeNull();
    expect(parseOwnIdentity({ user: { ...data.user, profileImageUrl: "data:image/svg+xml,bad" } }, viewer, api)?.avatar).toBeNull();
  });
  it("ne substitue pas une date locale, invalide ou appartenant à un tiers", () => {
    const createdAt = "2024-01-20T00:00:00.000Z";
    expect(parseMembershipDate({ user: { id: viewer, createdAt } }, viewer)).toBe(createdAt);
    expect(parseMembershipDate({ user: { id: viewer, createdAt: "2024-02-31T00:00:00.000Z" } }, viewer)).toBeNull();
    expect(parseMembershipDate({ user: { id: "tiers", createdAt } }, viewer)).toBeNull();
    expect(parseMembershipDate({ user: { id: viewer } }, viewer)).toBeNull();
  });
  it("affiche les préférences locales optionnelles et refuse les autres clés", () => {
    expect(profileCoverKey(viewer, key)).toBe(key);
    expect(profileCoverKey(viewer, "nodefriends/profils/other/" + photo)).toBeNull();
    expect(profileCoverKey(viewer, "nodefriends/profils/" + viewer + "/../" + photo)).toBeNull();
    const shared = { username: "alice", avatar: null };
    expect(ownProfileView(viewer, shared, null, null).displayName).toBe("alice");
    expect(ownProfileView(viewer, shared, { displayName: "  Alice locale ", bio: " ", city: "Nice", interests: ["VR", "  "], coverKey: key }, null))
      .toEqual({ displayName: "Alice locale", username: "alice", avatar: null, bio: null, city: "Nice", interests: ["VR"], hasCover: true, memberSince: null });
  });
});
