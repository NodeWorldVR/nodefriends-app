CREATE TABLE "nodefriends_moderators" (
    "user_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "nodefriends_moderators_pkey" PRIMARY KEY ("user_id")
);
