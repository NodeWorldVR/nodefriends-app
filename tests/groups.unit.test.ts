import { describe, expect, it } from "vitest";
import { canReadGroupPosts, canReadGroupPublication, defaultGroupCover, groupCoverUrl, parseGroupFields } from "../app/groups/groups";

describe("Groupes ouverts et privés", () => {
  it("distingue la consultation et l’adhésion sans ouvrir les groupes aux visiteurs", () => {
    expect(canReadGroupPosts("OPEN", true, null)).toBe(true);
    expect(canReadGroupPosts("OPEN", false, null)).toBe(false);
    expect(canReadGroupPosts("PRIVATE", true, null)).toBe(false);
    expect(canReadGroupPosts("PRIVATE", true, "MEMBER")).toBe(true);
    expect(canReadGroupPosts("PRIVATE", true, "OWNER")).toBe(true);
  });

  it("demande un nom et un choix de visibilité, pas une description", () => {
    const form = new FormData();
    form.set("name", "  Atelier XR  ");
    form.set("description", " ");
    form.set("visibility", "OPEN");
    expect(parseGroupFields(form)).toEqual({ name: "Atelier XR", description: "", visibility: "OPEN" });
    form.set("visibility", "PUBLIC");
    expect(parseGroupFields(form)).toBeNull();
    form.set("visibility", "PRIVATE");
    form.set("name", " ");
    expect(parseGroupFields(form)).toBeNull();
  });

  it("choisit l’image neutre si aucune couverture n’est fournie", () => {
    expect(groupCoverUrl("groupe", false)).toBe(defaultGroupCover);
    expect(groupCoverUrl("groupe", true)).toBe("/groupes/groupe/couverture");
  });
});

it.each([
  ["author", null, true, false],
  ["author", "OWNER", true, true],
  ["friend", null, true, false],
  ["other", null, true, false],
  ["other", "MEMBER", true, true],
  ["guest", null, false, false],
  ["blocked", "MEMBER", false, false],
  ["unverified", "MEMBER", false, false],
] as const)("T-20.01 · droits d’un lecteur %s avec rôle %s", (reader, role, open, privateGroup) => {
  expect(canReadGroupPublication("OPEN", role, reader)).toBe(open);
  expect(canReadGroupPublication("PRIVATE", role, reader)).toBe(privateGroup);
});
