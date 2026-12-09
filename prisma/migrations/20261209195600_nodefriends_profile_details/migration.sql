CREATE TABLE nodefriends_profile_details (
  user_id uuid PRIMARY KEY,
  display_name text,
  bio text,
  city text,
  interests text[] NOT NULL DEFAULT ARRAY[]::text[],
  cover_key text
);
