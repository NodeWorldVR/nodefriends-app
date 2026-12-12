ALTER TABLE nodefriends_publication_drafts ADD COLUMN media_alternatives JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE nodefriends_published_media
  ADD COLUMN alt_text TEXT,
  ADD COLUMN audio_transcript TEXT,
  ADD COLUMN caption_languages TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN caption_tracks JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD CONSTRAINT nodefriends_caption_languages_limit CHECK (cardinality(caption_languages) <= 5);
