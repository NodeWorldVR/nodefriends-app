CREATE TABLE "nodefriends_notifications" (
  "id" UUID NOT NULL PRIMARY KEY,
  "recipient_id" UUID NOT NULL,
  "kind" TEXT NOT NULL,
  "event_id" UUID NOT NULL,
  "target_id" UUID NOT NULL,
  "actor_id" UUID,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "read_at" TIMESTAMPTZ(3)
);

CREATE UNIQUE INDEX "nodefriends_notifications_event_key" ON "nodefriends_notifications" ("recipient_id", "kind", "event_id");
CREATE INDEX "nodefriends_notifications_order_idx" ON "nodefriends_notifications" ("recipient_id", "created_at", "id");
CREATE INDEX "nodefriends_notifications_read_idx" ON "nodefriends_notifications" ("recipient_id", "read_at");

CREATE TABLE "nodefriends_notification_preferences" (
  "user_id" UUID NOT NULL,
  "category" TEXT NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY ("user_id", "category")
);
