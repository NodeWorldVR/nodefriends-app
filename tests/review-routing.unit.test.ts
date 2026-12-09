import { describe, expect, it } from "vitest";
import { groupReviewFilter, platformReviewFilter } from "../app/moderation/review.server";
import { groupContentReportKinds, urgentReportReasons } from "../app/moderation/review";

describe("T-30.01 · routage des dossiers", () => {
  it("réserve la file d’un groupe à ses contenus ordinaires non transmis", () => {
    expect(groupReviewFilter("test")).toEqual({
      groupId: "test", transferredAt: null, closedAt: null,
      targetKind: { in: ["publication", "media", "comment"] },
      reason: { notIn: ["violence", "sexualization_child", "danger_minors"] },
    });
  });
  it("oriente les cas hors groupe, messages, groupes entiers, cas graves et transferts vers NodeFriends", () => {
    expect(platformReviewFilter()).toEqual({
      closedAt: null,
      OR: [
        { groupId: null },
        { transferredAt: { not: null } },
        { targetKind: { notIn: [...groupContentReportKinds] } },
        { reason: { in: [...urgentReportReasons] } },
      ],
    });
  });
});
