CREATE TABLE "nodefriends_publication_drafts" (
  "id" UUID PRIMARY KEY,
  "author_id" UUID NOT NULL,
  "body" TEXT NOT NULL,
  "audience" "PublicationAudience" NOT NULL DEFAULT 'FRIENDS',
  "media_ids" UUID[] NOT NULL,
  "updated_at" TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX "nodefriends_publication_drafts_author_id_idx" ON "nodefriends_publication_drafts" ("author_id");
