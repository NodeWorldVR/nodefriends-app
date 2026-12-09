CREATE TYPE "NodeFriendsExportState" AS ENUM ('QUEUED', 'PROCESSING', 'READY', 'FAILED', 'EXPIRED');
CREATE TABLE "nodefriends_exports" (
  "id" UUID PRIMARY KEY,
  "user_id" UUID NOT NULL UNIQUE,
  "session_hash" CHAR(64),
  "state" "NodeFriendsExportState" NOT NULL DEFAULT 'QUEUED',
  "requested_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lease_id" UUID,
  "lease_until" TIMESTAMPTZ(3),
  "ready_at" TIMESTAMPTZ(3),
  "expires_at" TIMESTAMPTZ(3),
  "object_key" TEXT,
  "size_bytes" BIGINT,
  "messenger_reason" TEXT
);
CREATE INDEX "nodefriends_exports_queue_idx" ON "nodefriends_exports" ("state", "requested_at");
CREATE INDEX "nodefriends_exports_expiry_idx" ON "nodefriends_exports" ("state", "expires_at");
