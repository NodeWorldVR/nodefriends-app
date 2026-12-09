CREATE TYPE "NodeFriendsCommentPolicy" AS ENUM ('CLOSED', 'FRIENDS', 'MEMBERS');
ALTER TABLE "nodefriends_publications"
  ADD COLUMN "comment_policy" "NodeFriendsCommentPolicy" NOT NULL DEFAULT 'CLOSED';

CREATE TABLE "nodefriends_publication_comments" (
  "id" UUID NOT NULL,
  "publication_id" UUID NOT NULL,
  "author_id" UUID NOT NULL,
  "body" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "nodefriends_publication_comments_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "nodefriends_publication_comments_publication_id_fkey" FOREIGN KEY ("publication_id")
    REFERENCES "nodefriends_publications"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "nodefriends_comments_by_publication_idx"
  ON "nodefriends_publication_comments" ("publication_id", "created_at", "id");
