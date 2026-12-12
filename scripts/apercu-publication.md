# Aperçu local d’une publication publique

Démo de lecture uniquement. Le post d’origine ne contient **ni auteur associé ni photo**. La photo est un scénario séparé. Aucune inscription anonyme ni migration de la base applicative n’est ajoutée.

Avec les clients PostgreSQL installés et une instance locale :

```sh
npm ci
createdb -h 127.0.0.1 nodefriends_preview
psql -h 127.0.0.1 -d nodefriends_preview -v ON_ERROR_STOP=1 -f scripts/seed-publication-preview.sql
export NODEFRIENDS_PREVIEW_DATABASE_URL='postgresql://UTILISATEUR@127.0.0.1:5432/nodefriends_preview'
npm run dev -- --host 127.0.0.1
```

Remplacer `UTILISATEUR` et compléter la connexion selon la configuration locale. Ouvrir le lien `/publications/premiere-publication` sur l’URL affichée par le serveur. `/publications/publication-photo` présente la démo avec photo et `/publications/publication-amis` renvoie un 404.

La route de démo renvoie aussi 404 sans variable d’environnement dédiée ou avec une adresse de base non locale. Ne pas injecter cette variable en staging ni en production. L’illustration est un fichier de démonstration public, et non un exemple de stockage des médias privés.

Pour vérifier l’aperçu sur PC et mobile, arrêter le serveur de développement et lancer `npm run test:unit` puis `npm run test:e2e -- publication-preview.spec.ts` avec la même variable exportée. Sans la variable, le scénario vérifie uniquement que la démo est désactivée.
