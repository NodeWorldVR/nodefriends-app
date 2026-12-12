ALTER TABLE nodefriends_account_preferences
  ADD COLUMN appearance_theme TEXT NOT NULL DEFAULT 'dark' CHECK (appearance_theme IN ('dark','light','system')),
  ADD COLUMN appearance_text TEXT NOT NULL DEFAULT 'standard' CHECK (appearance_text IN ('standard','large','larger')),
  ADD COLUMN appearance_density TEXT NOT NULL DEFAULT 'comfortable' CHECK (appearance_density IN ('comfortable','compact')),
  ADD COLUMN appearance_reduce_motion BOOLEAN NOT NULL DEFAULT false;
