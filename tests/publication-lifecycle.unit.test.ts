import { describe, expect, it } from "vitest";
import { canReadCommentCap, isRestorable, newCommentCap, restorationWindowMs } from "../app/publications/lifecycle";

describe("T-42 · Cycle de vie des publications", () => {
  it("n’élargit pas un commentaire réservé aux amis, même sur un post devenu public", () => {
    expect(canReadCommentCap("FRIENDS", "friend")).toBe(true);
    expect(canReadCommentCap("FRIENDS", "author")).toBe(true);
    expect(canReadCommentCap("FRIENDS", "guest")).toBe(false);
    expect(canReadCommentCap("FRIENDS", "other")).toBe(false);
    expect(canReadCommentCap("PUBLIC", "guest")).toBe(true);
  });
  it("plafonne une réponse par le fil d’origine et conserve les permissions des groupes", () => {
    expect(newCommentCap("PUBLIC", false, "FRIENDS")).toBe("FRIENDS");
    expect(newCommentCap("FRIENDS", false, "PUBLIC")).toBe("FRIENDS");
    expect(newCommentCap("PUBLIC", false)).toBe("PUBLIC");
    expect(newCommentCap("FRIENDS", true)).toBe("PUBLIC");
  });
  it("refuse la restauration à partir de l’échéance exacte", () => {
    const removed = new Date("2026-12-01T22:00:00Z");
    expect(isRestorable(removed, new Date(removed.getTime() + restorationWindowMs - 1))).toBe(true);
    expect(isRestorable(removed, new Date(removed.getTime() + restorationWindowMs))).toBe(false);
    expect(isRestorable(removed, new Date(removed.getTime() - 1))).toBe(false);
    expect(isRestorable(null, new Date())).toBe(false);
  });
});
