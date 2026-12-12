import { describe, expect, it } from "vitest";
import { actionLimits, ActionLimitReached, limitWait } from "../app/abuse/limits";

describe("Limites anti-spam validées", () => {
  const now = new Date("2026-12-09T17:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms);

  it("utilise trois limites distinctes, sans quota de signalement ni quota Messenger local", () => {
    expect(Object.keys(actionLimits)).toEqual(["publication", "comment", "group_invite"]);
    expect(actionLimits.publication).toMatchObject({ maximum: 5, seconds: 600 });
    expect(actionLimits.comment).toMatchObject({ maximum: 15, seconds: 600 });
    expect(actionLimits.group_invite).toMatchObject({ maximum: 10, seconds: 3600 });
  });
  it("ne refuse pas la dernière action autorisée et rouvre exactement à l’expiration", () => {
    expect(limitWait("publication", 4, now, now)).toBe(0);
    expect(limitWait("publication", 5, ago(599_999), now)).toBe(1);
    expect(limitWait("publication", 5, ago(600_000), now)).toBe(0);
    expect(limitWait("comment", 15, ago(0), now)).toBe(600);
    expect(limitWait("group_invite", 10, ago(600_000), now)).toBe(3000);
  });
  it("annonce la reprise sans exposer de détails sur le destinataire", () => {
    expect(new ActionLimitReached("group_invite", 61).message).toBe("Trop d’invitations de groupe rapprochées. Réessaie dans 2 min.");
    expect(new ActionLimitReached("comment", 1).message).toContain("1 seconde.");
  });
});
