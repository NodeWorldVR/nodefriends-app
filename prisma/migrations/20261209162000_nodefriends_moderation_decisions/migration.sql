ALTER TABLE "nodefriends_publications" ADD COLUMN "hidden_by_report_id" UUID;
ALTER TABLE "nodefriends_publication_comments" ADD COLUMN "hidden_by_report_id" UUID;
ALTER TABLE "nodefriends_published_media" ADD COLUMN "hidden_by_report_id" UUID;
ALTER TABLE "nodefriends_reports"
  ADD COLUMN "decision" TEXT,
  ADD COLUMN "decided_at" TIMESTAMPTZ(3),
  ADD COLUMN "decided_by" UUID,
  ADD COLUMN "decision_reason" TEXT,
  ADD COLUMN "subject_id" UUID,
  ADD COLUMN "suspended_until" TIMESTAMPTZ(3),
  ADD COLUMN "lifted_at" TIMESTAMPTZ(3),
  ADD COLUMN "lifted_by" UUID,
  ADD COLUMN "lift_reason" TEXT;
CREATE INDEX "nodefriends_reports_active_suspensions_idx"
ON "nodefriends_reports"("subject_id", "decision", "lifted_at", "suspended_until");
