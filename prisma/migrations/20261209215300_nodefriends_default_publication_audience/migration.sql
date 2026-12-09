ALTER TABLE nodefriends_account_preferences
  ADD COLUMN default_publication_audience "PublicationAudience" NOT NULL DEFAULT 'FRIENDS';
