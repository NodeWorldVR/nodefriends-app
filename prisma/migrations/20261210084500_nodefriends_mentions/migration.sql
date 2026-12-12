ALTER TABLE nodefriends_notifications
  ADD COLUMN mention_name TEXT,
  ADD COLUMN mention_pending BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN mention_friends_only BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX nodefriends_notifications_pending_idx
  ON nodefriends_notifications (recipient_id, mention_pending, created_at, id);
