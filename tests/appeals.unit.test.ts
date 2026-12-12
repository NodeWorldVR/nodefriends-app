import { describe, expect, it, vi } from "vitest";
import { appealDeadline, appealText, eligibleAppeal } from "../app/moderation/appeals";
import { runModerationMaintenance, submitAppeal } from "../app/moderation/appeals.server";

const start = new Date("2026-03-20T08:30:00Z");
describe("T-30.03 · recours et clôture", () => {
  it("laisse exactement 30 jours écoulés, y compris au changement d’heure", () => {
    const end = appealDeadline(start);
    expect(end.toISOString()).toBe("2026-04-19T08:30:00.000Z");
    expect(eligibleAppeal(start, false, false, new Date(+end - 1))).toBe(true);
    expect(eligibleAppeal(start, false, false, end)).toBe(false);
    expect(eligibleAppeal(start, true, false, start)).toBe(false);
    expect(eligibleAppeal(start, false, true, start)).toBe(false);
    expect(appealText("  motif  ")).toBe("motif");
    expect(appealText("  ")).toBeNull();
  });
  it("ne réserve la soumission qu’au membre visé, une seule fois", async () => {
    const updateMany = vi.fn().mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    const db = { nodeFriendsReport: { updateMany } } as unknown as Parameters<typeof submitAppeal>[0];
    const id = "3f109aee-33aa-4421-8704-423db02f1d0c";
    expect(await submitAppeal(db, "subject", id, "motif", start)).toBe(true);
    expect(await submitAppeal(db, "subject", id, "autre motif", start)).toBe(false);
    expect(updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ subjectId: "subject", id, appealRequestedAt: null, closedAt: null }),
      data: { appealRequestedAt: start, appealBody: "motif" },
    }));
  });
  it("ferme avant de purger et rattrape une échéance durant l’arrêt du serveur", async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 3 });
    const execute = vi.fn().mockResolvedValue(2);
    const db = { nodeFriendsReport: { updateMany }, $executeRaw: execute } as unknown as Parameters<typeof runModerationMaintenance>[0];
    expect(await runModerationMaintenance(db, start)).toEqual({ closed: 2, purged: 3 });
    expect(execute.mock.calls[0][0][0]).toContain("to_timestamp(extract(epoch FROM decided_at) + 2592000)");
    expect(execute.mock.invocationCallOrder[0]).toBeLessThan(updateMany.mock.invocationCallOrder[0]);
  });
});
