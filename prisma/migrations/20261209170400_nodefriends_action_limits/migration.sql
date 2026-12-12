CREATE TABLE "nodefriends_action_usage" (
  "id" UUID NOT NULL PRIMARY KEY,
  "user_id" UUID NOT NULL,
  "kind" TEXT NOT NULL,
  "occurred_at" TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX "nodefriends_action_usage_window_idx" ON "nodefriends_action_usage" ("user_id", "kind", "occurred_at", "id");
CREATE INDEX "nodefriends_action_usage_cleanup_idx" ON "nodefriends_action_usage" ("occurred_at");
