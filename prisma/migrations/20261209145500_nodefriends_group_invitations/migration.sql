CREATE TABLE "nodefriends_group_invitations" (
  "id" UUID NOT NULL,
  "group_id" UUID NOT NULL,
  "invited_user_id" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "nodefriends_group_invitations_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "nodefriends_group_invitations_group_id_fkey" FOREIGN KEY ("group_id")
    REFERENCES "nodefriends_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "nodefriends_group_invitation_recipient_key"
  ON "nodefriends_group_invitations" ("group_id", "invited_user_id");
CREATE INDEX "nodefriends_group_invites_recipient_idx" ON "nodefriends_group_invitations" ("invited_user_id");

CREATE TABLE "nodefriends_group_invite_links" (
  "id" UUID NOT NULL,
  "group_id" UUID NOT NULL,
  "token_hash" CHAR(64) NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expires_at" TIMESTAMPTZ(3) NOT NULL,
  "revoked_at" TIMESTAMPTZ(3),
  "consumed_at" TIMESTAMPTZ(3),
  CONSTRAINT "nodefriends_group_invite_links_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "nodefriends_group_invite_links_group_id_fkey" FOREIGN KEY ("group_id")
    REFERENCES "nodefriends_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "nodefriends_group_invite_links_token_hash_key" ON "nodefriends_group_invite_links" ("token_hash");
CREATE INDEX "nodefriends_group_invite_links_group_id_idx" ON "nodefriends_group_invite_links" ("group_id");
