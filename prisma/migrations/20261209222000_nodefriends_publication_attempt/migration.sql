ALTER TABLE nodefriends_publications ADD COLUMN submission_id UUID;
CREATE UNIQUE INDEX nodefriends_publications_author_submission_key
  ON nodefriends_publications (author_id, submission_id);
