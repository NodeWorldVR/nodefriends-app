ALTER TABLE "nodefriends_sessions"
  ADD COLUMN "credential_ciphertext" TEXT,
  ADD COLUMN "renewable_until" TIMESTAMPTZ(3);
ALTER TABLE "nodefriends_oidc_transactions" ADD COLUMN "return_path" TEXT;
