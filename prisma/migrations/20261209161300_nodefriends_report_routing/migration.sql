ALTER TABLE "nodefriends_reports" ADD COLUMN "transferred_at" TIMESTAMPTZ(3),
    ADD COLUMN "transferred_by" UUID;
CREATE INDEX "nodefriends_reports_queue_group_idx"
ON "nodefriends_reports"("group_id", "closed_at", "transferred_at", "created_at", "id");
