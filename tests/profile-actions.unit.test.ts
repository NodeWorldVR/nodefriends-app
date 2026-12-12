import { describe, expect, it } from "vitest";
import { relationshipIntent, relationshipStatus } from "../app/profiles/relationship-actions";

describe("T-18.03 · Actions de relation sur un profil", () => {
  it("n’utilise que le pseudo et les demandes confirmés par NodeWorld", () => {
    const relation = { access: "other", username: "alice" } as const;
    expect(relationshipIntent(relation, false, "send")).toEqual({ kind: "send", username: "alice" });
    const incoming = { ...relation, requestState: "incoming", requestId: "demande-verifiee" } as const;
    expect(relationshipIntent(incoming, false, "send")).toBeNull();
    expect(relationshipIntent(incoming, false, "accept")).toEqual({ kind: "accept", id: "demande-verifiee" });
    expect(relationshipIntent(incoming, false, "reject")).toEqual({ kind: "reject", id: "demande-verifiee" });
  });
  it("n’autorise pas un second envoi pendant une demande locale ou synchronisée", () => {
    const relation = { access: "other", username: "alice" } as const;
    expect(relationshipStatus(relation, true)).toBe("local");
    expect(relationshipIntent(relation, true, "send")).toBeNull();
    expect(relationshipIntent({ ...relation, requestState: "outgoing" }, false, "send")).toBeNull();
  });
  it("ne donne aucun droit de mutation à un accès refusé ou déjà ami", () => {
    for (const access of ["guest", "blocked", "unverified", "friend", "author"] as const) {
      expect(relationshipIntent({ access, username: "alice" }, false, "send")).toBeNull();
      expect(relationshipIntent({ access, requestState: "incoming", requestId: "autre" }, false, "accept")).toBeNull();
    }
  });
});
