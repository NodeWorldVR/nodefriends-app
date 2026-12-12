ALTER TABLE nodefriends_publications
  ADD COLUMN edited_at timestamptz(3),
  ADD COLUMN removed_at timestamptz(3),
  ADD COLUMN revision integer NOT NULL DEFAULT 0;
CREATE INDEX nodefriends_publications_trash_idx ON nodefriends_publications(author_id, removed_at);

ALTER TABLE nodefriends_publication_comments
  ADD COLUMN audience_cap "PublicationAudience" NOT NULL DEFAULT 'PUBLIC';
UPDATE nodefriends_publication_comments c
SET audience_cap = 'FRIENDS'
FROM nodefriends_publications p
WHERE c.publication_id = p.id AND p.audience = 'FRIENDS' AND p.group_id IS NULL;

ALTER TABLE nodefriends_reports ADD COLUMN target_media_id uuid;
UPDATE nodefriends_reports r
SET target_media_id = m.media_id
FROM nodefriends_published_media m
WHERE r.target_kind = 'media' AND r.publication_id = m.publication_id AND r.media_position = m.position;
