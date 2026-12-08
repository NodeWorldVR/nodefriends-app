BEGIN;

DO $$
BEGIN
  IF current_database() <> 'nodefriends_preview' THEN
    RAISE EXCEPTION 'Ce script doit être exécuté dans la base nodefriends_preview uniquement.';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS preview_publication (
  id text PRIMARY KEY,
  body text NOT NULL,
  audience text NOT NULL CHECK (audience IN ('PUBLIC', 'FRIENDS')),
  author_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  image_key text
);

INSERT INTO preview_publication (id, body, audience, author_id, image_key) VALUES
  ('premiere-publication', E'Bonjour NodeFriends ! 👋\n\nVoici la première publication texte de test. Elle est publique : si tu lis ce message, le lien fonctionne même sans compte.', 'PUBLIC', NULL, NULL),
  ('publication-photo', 'Quelques jours à Lisbonne, entre les ruelles et les vieux trams.', 'PUBLIC', NULL, 'lisbonne'),
  ('publication-amis', 'Texte réservé aux amis', 'FRIENDS', NULL, 'lisbonne')
ON CONFLICT (id) DO UPDATE SET
  body = EXCLUDED.body, audience = EXCLUDED.audience,
  author_id = EXCLUDED.author_id, image_key = EXCLUDED.image_key;

COMMIT;
