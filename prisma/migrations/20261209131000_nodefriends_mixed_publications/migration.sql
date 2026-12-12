ALTER TABLE "nodefriends_published_photos" RENAME TO "nodefriends_published_media";
ALTER TABLE "nodefriends_published_media" DROP CONSTRAINT "nodefriends_published_photos_position_check";
ALTER TABLE "nodefriends_published_media" ADD CONSTRAINT "nodefriends_published_media_position_check" CHECK ("position" BETWEEN 1 AND 12);
ALTER TABLE "nodefriends_published_media" RENAME CONSTRAINT "nodefriends_published_photos_pkey" TO "nodefriends_published_media_pkey";
ALTER TABLE "nodefriends_published_media" RENAME CONSTRAINT "nodefriends_published_photos_publication_id_fkey" TO "nodefriends_published_media_publication_id_fkey";
ALTER TABLE "nodefriends_published_media" RENAME CONSTRAINT "nodefriends_published_photos_media_id_fkey" TO "nodefriends_published_media_media_id_fkey";
ALTER TABLE "nodefriends_published_media" RENAME CONSTRAINT "nodefriends_published_photos_publication_id_media_id_key" TO "nodefriends_published_media_publication_id_media_id_key";
ALTER INDEX "nodefriends_published_photos_media_id_idx" RENAME TO "nodefriends_published_media_media_id_idx";
ALTER TABLE "nodefriends_published_media" ADD COLUMN "kind" "NodeFriendsMediaKind" NOT NULL DEFAULT 'PHOTO', ADD COLUMN "size_bytes" INTEGER;
