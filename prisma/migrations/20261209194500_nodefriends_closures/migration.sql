ALTER TABLE nodefriends_sessions ADD COLUMN issued_at timestamptz(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE nodefriends_groups ADD COLUMN closure_owner_id uuid;
CREATE TABLE nodefriends_closures (
  user_id uuid PRIMARY KEY,
  closed_at timestamptz(3) NOT NULL,
  deadline timestamptz(3) NOT NULL,
  cancelled_at timestamptz(3),
  CHECK (deadline > closed_at)
);
CREATE TABLE nodefriends_group_handoffs (
  group_id uuid PRIMARY KEY REFERENCES nodefriends_groups(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  invited_id uuid NOT NULL,
  CHECK (owner_id <> invited_id)
);
CREATE INDEX nodefriends_group_handoffs_invited_id_idx ON nodefriends_group_handoffs(invited_id);
CREATE INDEX nodefriends_group_handoffs_owner_id_idx ON nodefriends_group_handoffs(owner_id);
