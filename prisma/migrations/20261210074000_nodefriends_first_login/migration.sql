CREATE TABLE nodefriends_first_logins (
  user_id UUID PRIMARY KEY
);

-- Ne pas rejouer le premier accueil pour les comptes déjà vus dans les sessions.
INSERT INTO nodefriends_first_logins (user_id)
SELECT DISTINCT user_id FROM nodefriends_sessions
ON CONFLICT DO NOTHING;

ALTER TABLE nodefriends_sessions ADD COLUMN welcome_destination TEXT;
