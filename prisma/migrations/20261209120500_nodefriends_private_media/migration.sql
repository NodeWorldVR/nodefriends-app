CREATE TYPE "NodeFriendsMediaKind" AS ENUM ('PHOTO', 'MUSIC', 'VIDEO', 'SHORT');
CREATE TABLE "nodefriends_media" (
  "id" UUID NOT NULL PRIMARY KEY,
  "owner_id" UUID NOT NULL,
  "kind" "NodeFriendsMediaKind" NOT NULL,
  "file_name" TEXT NOT NULL,
  "object_key" TEXT NOT NULL UNIQUE,
  "mime_type" TEXT NOT NULL,
  "size_bytes" INTEGER NOT NULL CHECK ("size_bytes" > 0),
  "ready" BOOLEAN NOT NULL DEFAULT FALSE,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "nodefriends_media_owner_id_created_at_idx" ON "nodefriends_media" ("owner_id", "created_at");
