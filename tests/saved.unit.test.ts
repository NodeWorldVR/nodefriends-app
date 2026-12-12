import { describe, expect, it } from "vitest";
import { canSeeSavedPublication, parseSaveChoice } from "../app/publications/saved";

describe("Liste privée Enregistrés", () => {
  it("n’est lisible que par le propriétaire connecté", () => {
    expect(canSeeSavedPublication("bob", "bob", "PUBLIC", "other")).toBe(true);
    expect(canSeeSavedPublication("bob", "alice", "PUBLIC", "friend")).toBe(false);
    expect(canSeeSavedPublication("bob", null, "PUBLIC", "guest")).toBe(false);
  });

  it("ne maintient pas l’accès au post si le droit original est perdu", () => {
    expect(canSeeSavedPublication("bob", "bob", "FRIENDS", "friend")).toBe(true);
    expect(canSeeSavedPublication("bob", "bob", "FRIENDS", "other")).toBe(false);
    expect(canSeeSavedPublication("bob", "bob", "PUBLIC", "blocked")).toBe(false);
    expect(canSeeSavedPublication("bob", "bob", "PUBLIC", "unverified")).toBe(false);
  });

  it("distingue deux intentions idempotentes, sans action implicite", () => {
    expect(parseSaveChoice("save")).toBe(true);
    expect(parseSaveChoice("remove")).toBe(false);
    expect(parseSaveChoice("toggle")).toBeUndefined();
  });
});
