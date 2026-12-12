CREATE TABLE "nodefriends_publication_reposts" (
  "id" UUID NOT NULL,
  "original_id" UUID NOT NULL,
  "author_id" UUID NOT NULL,
  "body" TEXT NOT NULL DEFAULT '',
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "nodefriends_publication_reposts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "nodefriends_publication_reposts_original_fkey" FOREIGN KEY ("original_id")
    REFERENCES "nodefriends_publications"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "nodefriends_reposts_author_created_idx"
  ON "nodefriends_publication_reposts" ("author_id", "created_at", "id");
CREATE INDEX "nodefriends_reposts_original_idx" ON "nodefriends_publication_reposts" ("original_id");
