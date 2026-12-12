CREATE TABLE nodefriends_follows (
  id UUID PRIMARY KEY,
  follower_id UUID NOT NULL,
  followed_id UUID NOT NULL,
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  accepted_at TIMESTAMPTZ(3),
  CONSTRAINT nodefriends_follows_distinct_check CHECK (follower_id <> followed_id)
);
CREATE UNIQUE INDEX nodefriends_follows_pair_key ON nodefriends_follows (follower_id, followed_id);
CREATE INDEX nodefriends_follows_target_idx ON nodefriends_follows (followed_id, created_at, id);
CREATE INDEX nodefriends_follows_owner_idx ON nodefriends_follows (follower_id, created_at, id);
