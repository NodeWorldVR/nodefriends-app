ALTER TABLE "nodefriends_reports"
  ADD COLUMN "appeal_requested_at" TIMESTAMPTZ(3),
  ADD COLUMN "appeal_body" TEXT,
  ADD COLUMN "appeal_resolved_at" TIMESTAMPTZ(3),
  ADD COLUMN "appeal_resolved_by" UUID,
  ADD COLUMN "appeal_outcome" TEXT,
  ADD COLUMN "appeal_reason" TEXT;
CREATE INDEX "nodefriends_reports_appeals_idx"
ON "nodefriends_reports"("appeal_resolved_at", "appeal_requested_at", "id");
