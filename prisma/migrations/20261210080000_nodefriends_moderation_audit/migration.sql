CREATE TABLE nodefriends_moderation_audit (
  id UUID PRIMARY KEY,
  report_id UUID NOT NULL,
  actor_id UUID NOT NULL,
  target_kind TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  action TEXT NOT NULL,
  encrypted_evidence TEXT,
  occurred_at TIMESTAMPTZ(3) NOT NULL,
  expires_at TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX nodefriends_moderation_audit_order_idx ON nodefriends_moderation_audit (occurred_at DESC, id DESC);
CREATE INDEX nodefriends_moderation_audit_expiry_idx ON nodefriends_moderation_audit (expires_at);
