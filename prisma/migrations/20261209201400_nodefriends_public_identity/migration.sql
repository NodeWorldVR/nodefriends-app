CREATE TABLE nodefriends_public_identities (
  user_id uuid PRIMARY KEY,
  username text NOT NULL,
  avatar_url text
);
