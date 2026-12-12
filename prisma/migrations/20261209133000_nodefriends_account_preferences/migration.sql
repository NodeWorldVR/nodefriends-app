CREATE TABLE "nodefriends_account_preferences" (
    "user_id" UUID NOT NULL,
    "shorts_autoplay" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "nodefriends_account_preferences_pkey" PRIMARY KEY ("user_id")
);
