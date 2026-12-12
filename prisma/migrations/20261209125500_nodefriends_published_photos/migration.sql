CREATE TABLE "nodefriends_published_photos" (
  "publication_id" UUID NOT NULL REFERENCES "nodefriends_publications" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "position" INTEGER NOT NULL CHECK ("position" BETWEEN 1 AND 10),
  "media_id" UUID NOT NULL REFERENCES "nodefriends_media" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "object_key" TEXT NOT NULL,
  "mime_type" TEXT NOT NULL,
  PRIMARY KEY ("publication_id", "position"),
  UNIQUE ("publication_id", "media_id")
);
CREATE INDEX "nodefriends_published_photos_media_id_idx" ON "nodefriends_published_photos" ("media_id");
