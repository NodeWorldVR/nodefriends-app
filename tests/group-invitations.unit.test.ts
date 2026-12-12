import { describe, expect, it } from "vitest";
import { groupInviteLink, inviteExpiresAt, inviteToken, nodeWorldProfileId } from "../app/groups/invitations";

const id = "11c9195a-2de4-4072-b83c-fc44b7d6a5a8";
const sampleToken = "k".repeat(43);

describe("Invitations privées", () => {
  it("lit l’UUID uniquement depuis un lien de profil NodeWorld officiel", () => {
    expect(nodeWorldProfileId("https://app.nodeworldvr.com/users/" + id)).toBe(id);
    expect(nodeWorldProfileId("https://app.nodeworldvr.com/users/" + id + "/?from=friends")).toBe(id);
    expect(nodeWorldProfileId("https://example.test/users/" + id)).toBeNull();
    expect(nodeWorldProfileId("https://app.nodeworldvr.com/avatars/" + id)).toBeNull();
    expect(nodeWorldProfileId("https://user@app.nodeworldvr.com/users/" + id)).toBeNull();
    expect(nodeWorldProfileId(id)).toBeNull();
  });
  it("garde le jeton dans le fragment et expire au bout de 7 jours", () => {
    const url = new URL(groupInviteLink("https://nodefriends.example", sampleToken)!);
    expect(url.pathname).toBe("/groupes/invitation");
    expect(url.search).toBe("");
    expect(url.hash).toBe("#" + sampleToken);
    expect(inviteToken("abc")).toBeNull();
    expect(inviteExpiresAt(new Date("2026-12-09T14:00:00Z")).toISOString()).toBe("2026-12-16T14:00:00.000Z");
  });
});
