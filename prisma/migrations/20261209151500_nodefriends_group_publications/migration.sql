ALTER TABLE "nodefriends_publications" ADD COLUMN "group_id" UUID;
ALTER TABLE "nodefriends_publication_drafts" ADD COLUMN "group_id" UUID;

ALTER TABLE "nodefriends_publications" ADD CONSTRAINT "nodefriends_publications_group_id_fkey"
  FOREIGN KEY ("group_id") REFERENCES "nodefriends_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "nodefriends_publication_drafts" ADD CONSTRAINT "nodefriends_publication_drafts_group_id_fkey"
  FOREIGN KEY ("group_id") REFERENCES "nodefriends_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- L’audience personnelle est ignorée pour une publication de groupe ; elle ne peut pas être publique.
ALTER TABLE "nodefriends_publications" ADD CONSTRAINT "nodefriends_group_post_scope_check"
  CHECK ("group_id" IS NULL OR "audience" = 'FRIENDS');
ALTER TABLE "nodefriends_publication_drafts" ADD CONSTRAINT "nodefriends_group_draft_scope_check"
  CHECK ("group_id" IS NULL OR "audience" = 'FRIENDS');

CREATE INDEX "nodefriends_publications_group_scope_idx" ON "nodefriends_publications" ("group_id", "created_at", "id");
CREATE INDEX "nodefriends_publication_drafts_group_id_idx" ON "nodefriends_publication_drafts" ("group_id");
