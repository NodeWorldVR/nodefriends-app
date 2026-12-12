CREATE TYPE "NodeFriendsReactionKind" AS ENUM ('LOVE', 'LIKE', 'HAHA', 'WOW', 'SAD', 'ANGRY');
CREATE TABLE "nodefriends_publication_reactions" (
  "publication_id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "kind" "NodeFriendsReactionKind" NOT NULL,
  CONSTRAINT "nodefriends_publication_reactions_pkey" PRIMARY KEY ("publication_id", "user_id"),
  CONSTRAINT "nodefriends_publication_reactions_publication_id_fkey" FOREIGN KEY ("publication_id")
    REFERENCES "nodefriends_publications"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
