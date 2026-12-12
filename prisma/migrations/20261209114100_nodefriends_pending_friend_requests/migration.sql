-- Uniquement dans la base autonome NodeFriends ; aucune copie d’amitié.
CREATE TYPE "PendingFriendRequestState" AS ENUM ('WAITING', 'REJECTED', 'UNCONFIRMED');
CREATE TABLE "nodefriends_pending_friend_requests" (
  "user_id" UUID NOT NULL,
  "recipient_username" VARCHAR(40) NOT NULL,
  "state" "PendingFriendRequestState" NOT NULL DEFAULT 'WAITING',
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("user_id", "recipient_username")
);
