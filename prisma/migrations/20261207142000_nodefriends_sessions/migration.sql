-- Sessions et transactions NodeFriends uniquement. user_id référence un identifiant externe de NodeWorld.
BEGIN;

CREATE TABLE "nodefriends_sessions" (
    "token_hash" CHAR(64) PRIMARY KEY,
    "user_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX "nodefriends_sessions_user_id_idx" ON "nodefriends_sessions"("user_id");
CREATE INDEX "nodefriends_sessions_expires_at_idx" ON "nodefriends_sessions"("expires_at");

CREATE TABLE "nodefriends_oidc_transactions" (
    "token_hash" CHAR(64) PRIMARY KEY,
    "state" TEXT NOT NULL,
    "nonce" TEXT NOT NULL,
    "code_verifier" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX "nodefriends_oidc_transactions_expires_at_idx" ON "nodefriends_oidc_transactions"("expires_at");

COMMIT;
