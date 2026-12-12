import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { evidenceRetentionMs, parseReportInput, parseReportTarget, reportHref, reportReasons } from "../app/moderation/reports";
import { matchesPreview, previewSignature, purgeExpiredMessengerEvidence, selectedEvidence } from "../app/moderation/reports.server";

const id = randomUUID(), peer = randomUUID(), actor = randomUUID();
const asTarget = (path: string) => parseReportTarget(new URL(path, "https://nodefriends.invalid").searchParams)!;
const message = asTarget(reportHref("message", id, { avec: peer }));
const draftId = randomUUID();
function form(reason = "sexualization_child", ids: string[] = []) {
  const values = new FormData();
  values.set("submission", draftId); values.set("reason", reason); values.set("details", " ");
  ids.forEach(id => values.append("context", id));
  return values;
}

describe("signalements", () => {
  it("distingue les trois motifs liés à la sexualisation et valide la cible", () => {
    expect(new Set([reportReasons.sexual, reportReasons.sexualization_adult, reportReasons.sexualization_child]).size).toBe(3);
    expect(asTarget(reportHref("media", id, { media: "12" })).position).toBe(12);
    expect(asTarget(reportHref("media", id, { media: "0" }))).toBeNull();
    expect(asTarget(reportHref("comment", id))).toBeNull();
    expect(asTarget(reportHref("message", id, { avec: "invalid" }))).toBeNull();
    expect(parseReportInput(form("choix_inexistant"), message)).toBeNull();
  });

  it("refuse un contexte en double, le message principal comme contexte et un sixième extrait", () => {
    const ids = Array.from({ length: 6 }, () => randomUUID());
    expect(parseReportInput(form("spam", ids.slice(0, 5)), message)?.context).toHaveLength(5);
    expect(parseReportInput(form("spam", ids), message)).toBeNull();
    expect(parseReportInput(form("spam", [id]), message)).toBeNull();
    expect(parseReportInput(form("spam", [ids[0], ids[0]]), message)).toBeNull();
    expect(parseReportInput(form("spam", ids.slice(0, 1)), asTarget(reportHref("profile", peer)))).toBeNull();
  });

  it("associe la confirmation au compte, à la session, à la sélection et à l’aperçu exact", () => {
    vi.stubEnv("NODEFRIENDS_SESSION_KEY", Buffer.alloc(32, 7).toString("base64url"));
    try {
      const first = randomUUID(), omitted = randomUUID();
      const items = [id, first, omitted].map((id, i) => ({ id, author: "Test", body: String(i), createdAt: "2026-12-09" }));
      const input = parseReportInput(form("spam", [first]), message)!;
      const evidence = selectedEvidence(message, input.context, items)!;
      expect(evidence.map(x => x.id)).toEqual([id, first]);
      expect(selectedEvidence(message, [randomUUID()], items)).toBeNull();
      const signature = previewSignature(actor, message, input, evidence, "session-a");
      expect(matchesPreview(signature, previewSignature(actor, message, input, evidence, "session-a"))).toBe(true);
      expect(matchesPreview(signature, previewSignature(actor, message, input, [{ ...evidence[0], body: "modifié" }, evidence[1]], "session-a"))).toBe(false);
      expect(matchesPreview(signature, previewSignature(actor, message, input, evidence, "session-b"))).toBe(false);
      expect(matchesPreview(signature, previewSignature(peer, message, input, evidence, "session-a"))).toBe(false);
    } finally { vi.unstubAllEnvs(); }
  });

  it("ne vise la purge qu’à partir de 30 jours après la clôture définitive d’un signalement Messenger", async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 2 });
    const db = { nodeFriendsReport: { updateMany } } as unknown as NonNullable<Parameters<typeof purgeExpiredMessengerEvidence>[1]>;
    const now = new Date("2026-12-09T15:00:00Z");
    expect(await purgeExpiredMessengerEvidence(now, db)).toBe(2);
    expect(updateMany).toHaveBeenCalledWith({ where: {
      targetKind: "message", closedAt: { lte: new Date(+now - evidenceRetentionMs) }, privateData: { not: null },
    }, data: { privateData: null } });
  });
});
