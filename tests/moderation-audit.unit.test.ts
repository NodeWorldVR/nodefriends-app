import { expect, test } from "vitest";
import { moderationAuditExpiry } from "../app/moderation/audit";

test("le journal dure un an calendaire avec une échéance UTC déterministe", () => {
  expect(moderationAuditExpiry(new Date("2026-12-10T07:51:34.285Z")).toISOString()).toBe("2027-12-10T07:51:34.285Z");
  expect(moderationAuditExpiry(new Date("2028-02-29T23:59:59.999Z")).toISOString()).toBe("2029-02-28T23:59:59.999Z");
});
