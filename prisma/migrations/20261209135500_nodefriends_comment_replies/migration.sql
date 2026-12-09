ALTER TABLE "nodefriends_publication_comments"
  ADD COLUMN "parent_id" UUID,
  ADD COLUMN "deleted_at" TIMESTAMPTZ(3),
  ADD COLUMN "edited_at" TIMESTAMPTZ(3);

CREATE UNIQUE INDEX "nodefriends_comment_publication_and_id_key"
  ON "nodefriends_publication_comments" ("publication_id", "id");

ALTER TABLE "nodefriends_publication_comments"
  ADD CONSTRAINT "nodefriends_comment_parent_same_post_fkey"
  FOREIGN KEY ("publication_id", "parent_id")
  REFERENCES "nodefriends_publication_comments" ("publication_id", "id")
  ON DELETE NO ACTION ON UPDATE NO ACTION;

CREATE INDEX "nodefriends_comment_thread_idx"
  ON "nodefriends_publication_comments" ("publication_id", "parent_id", "created_at", "id");
