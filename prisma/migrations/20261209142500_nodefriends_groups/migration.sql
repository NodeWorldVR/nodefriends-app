CREATE TYPE "NodeFriendsGroupVisibility" AS ENUM ('OPEN', 'PRIVATE');
CREATE TYPE "NodeFriendsGroupRole" AS ENUM ('OWNER', 'MEMBER');

CREATE TABLE "nodefriends_groups" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "visibility" "NodeFriendsGroupVisibility" NOT NULL,
  "cover_key" TEXT,
  "ready" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "nodefriends_groups_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "nodefriends_group_members" (
  "group_id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "role" "NodeFriendsGroupRole" NOT NULL DEFAULT 'MEMBER',
  "joined_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "nodefriends_group_members_pkey" PRIMARY KEY ("group_id", "user_id"),
  CONSTRAINT "nodefriends_group_members_group_id_fkey" FOREIGN KEY ("group_id")
    REFERENCES "nodefriends_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "nodefriends_group_members_user_id_idx" ON "nodefriends_group_members" ("user_id");

CREATE TABLE "nodefriends_group_requests" (
  "group_id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "nodefriends_group_requests_pkey" PRIMARY KEY ("group_id", "user_id"),
  CONSTRAINT "nodefriends_group_requests_group_id_fkey" FOREIGN KEY ("group_id")
    REFERENCES "nodefriends_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
