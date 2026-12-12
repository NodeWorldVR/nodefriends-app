CREATE TABLE "nodefriends_reports" (
    "id" UUID NOT NULL,
    "reporter_id" UUID NOT NULL,
    "submission_id" UUID NOT NULL,
    "target_kind" TEXT NOT NULL,
    "target_id" UUID NOT NULL,
    "publication_id" UUID,
    "media_position" INTEGER,
    "group_id" UUID,
    "reason" TEXT NOT NULL,
    "private_data" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closed_at" TIMESTAMPTZ(3),
    CONSTRAINT "nodefriends_reports_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "nodefriends_reports_submission_key" ON "nodefriends_reports"("reporter_id", "submission_id");
CREATE INDEX "nodefriends_reports_closed_idx" ON "nodefriends_reports"("closed_at");
