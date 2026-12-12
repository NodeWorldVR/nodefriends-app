import { describe, expect, it } from "vitest";
import { sessionsHref, sessionsPage, sessionTarget } from "../app/sessions/management";

describe("Gestion locale des sessions NodeFriends", () => {
  it("n’accepte qu’un identifiant de gestion, pas un cookie, un hash ou une URL", () => {
    const uuid = "7da91961-231e-4e56-852d-c02488d03040";
    expect(sessionTarget(uuid.toUpperCase())).toBe(uuid);
    for (const invalid of ["a".repeat(43), "f".repeat(64), "/fil", "", null, { session: uuid }])
      expect(sessionTarget(invalid)).toBeNull();
  });
  it("borne la pagination et garde le lien dans le compte", () => {
    for (const invalid of ["0", "-2", "1.5", "1e2", "9999999999", null])
      expect(sessionsPage(invalid)).toBe(1);
    expect(sessionsPage("2")).toBe(2);
    expect(sessionsHref(2)).toBe("/parametres/compte?sessions=2#sessions-nodefriends");
  });
});
