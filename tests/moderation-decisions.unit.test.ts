import { describe, expect, it, vi } from "vitest";
import { parseDecision } from "../app/moderation/decisions";
import { nodeFriendsAccessSuspended } from "../app/moderation/account-restriction.server";

const now = new Date("2026-12-09T12:00:00Z");
function input(fields: Record<string, string>) {
  const values = new FormData();
  for (const [k,v] of Object.entries(fields)) values.append(k,v);
  return values;
}

describe("T-30.02 · mesures ciblées", () => {
  it("réserve la suspension aux modes explicitement choisis", () => {
    expect(parseDecision(input({ intent: "suspend", motif: "  motif  ", mode: "manual" }), now))
      .toEqual({ kind: "suspend", reason: "motif", until: null });
    expect(parseDecision(input({ intent: "suspend", motif: "motif", mode: "temporary", duree: "2" }), now)?.until)
      .toEqual(new Date("2026-12-11T12:00:00Z"));
    for (const duree of ["", "0", "-1", "1.5", "1e2", "99999999999999"]) {
      expect(parseDecision(input({ intent: "suspend", motif: "motif", mode: "temporary", duree }), now)).toBeNull();
    }
    expect(parseDecision(input({ intent: "suspend", motif: "motif" }), now)).toBeNull();
  });
  it("demande un motif pour toute mesure ou levée", () => {
    for (const intent of ["dismiss", "hide", "lift"]) {
      expect(parseDecision(input({ intent, motif: "   " }), now)).toBeNull();
      expect(parseDecision(input({ intent, motif: "Motif de test" }), now)).toEqual({ kind: intent, reason: "Motif de test", until: null });
    }
  });
  it("ne tient compte que des suspensions locales non levées et non expirées", async () => {
    const findFirst = vi.fn().mockResolvedValueOnce({ id: "fixture" }).mockResolvedValueOnce(null);
    const db = { nodeFriendsReport: { findFirst } } as unknown as Parameters<typeof nodeFriendsAccessSuspended>[0];
    expect(await nodeFriendsAccessSuspended(db, "user", now)).toBe(true);
    expect(await nodeFriendsAccessSuspended(db, "user", now)).toBe(false);
    expect(findFirst).toHaveBeenCalledWith({
      where: { subjectId: "user", decision: "suspend", liftedAt: null, OR: [{ suspendedUntil: null }, { suspendedUntil: { gt: now } }] },
      select: { id: true },
    });
  });
});
