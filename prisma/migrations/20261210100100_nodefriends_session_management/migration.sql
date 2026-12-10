ALTER TABLE "nodefriends_sessions"
  ADD COLUMN "management_id" UUID NOT NULL DEFAULT gen_random_uuid();

CREATE UNIQUE INDEX "nodefriends_sessions_management_id_key"
  ON "nodefriends_sessions"("management_id");
