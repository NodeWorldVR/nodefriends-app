CREATE TABLE "nodefriends_saved_publications" (
  "user_id" UUID NOT NULL,
  "publication_id" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "nodefriends_saved_publications_pkey" PRIMARY KEY ("user_id", "publication_id"),
  CONSTRAINT "nodefriends_saved_publications_publication_id_fkey" FOREIGN KEY ("publication_id")
    REFERENCES "nodefriends_publications"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "nodefriends_saved_by_date_idx"
  ON "nodefriends_saved_publications" ("user_id", "created_at", "publication_id");
CREATE INDEX "nodefriends_saved_by_publication_idx" ON "nodefriends_saved_publications" ("publication_id");
