CREATE TYPE "PublicationAudience" AS ENUM ('FRIENDS', 'PUBLIC');
CREATE TABLE "nodefriends_publications" (
  "id" UUID NOT NULL PRIMARY KEY,
  "author_id" UUID NOT NULL,
  "body" TEXT NOT NULL,
  "audience" "PublicationAudience" NOT NULL DEFAULT 'FRIENDS',
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "nodefriends_publications_author_id_created_at_idx" ON "nodefriends_publications" ("author_id", "created_at");
