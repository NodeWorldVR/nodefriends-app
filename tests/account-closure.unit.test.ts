import { describe, expect, it } from "vitest";
import { closureDurationMs, closureState, sessionAfterClosure } from "../app/closure/state";

const closedAt = new Date("2026-12-01T22:00:00Z");
const deadline = new Date(closedAt.getTime() + closureDurationMs);
const row = { closedAt, deadline, cancelledAt: null };
describe("fermeture NodeFriends", () => {
  it("distingue un profil ordinaire, la fenêtre et l’échéance exacte", () => {
    expect(closureState(null, closedAt)).toBe("active");
    expect(closureState(row, closedAt)).toBe("pending");
    expect(deadline.toISOString()).toBe("2026-12-31T22:00:00.000Z");
    expect(closureState(row, new Date(deadline.getTime() - 1))).toBe("pending");
    expect(closureState(row, deadline)).toBe("final");
  });
  it("ne rend pas les anciennes sessions utilisables après annulation", () => {
    const cancelled = { ...row, cancelledAt: new Date("2026-12-02T22:00:00Z") };
    expect(closureState(cancelled, deadline)).toBe("active");
    expect(sessionAfterClosure(cancelled, new Date(closedAt.getTime() - 1))).toBe(false);
    expect(sessionAfterClosure(cancelled, closedAt)).toBe(false);
    expect(sessionAfterClosure(cancelled, cancelled.cancelledAt)).toBe(true);
    expect(sessionAfterClosure(null, closedAt)).toBe(true);
  });
});
