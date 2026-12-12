CREATE TABLE "nodefriends_publication_comment_likes" (
  "comment_id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  CONSTRAINT "nodefriends_publication_comment_likes_pkey" PRIMARY KEY ("comment_id", "user_id"),
  CONSTRAINT "nodefriends_publication_comment_likes_comment_id_fkey" FOREIGN KEY ("comment_id")
    REFERENCES "nodefriends_publication_comments"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
