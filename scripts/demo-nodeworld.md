# Tester NodeFriends avec un NodeWorld VR fictif

Cette démo utilise l’interface et le serveur NodeFriends réels, mais simule les services NodeWorld VR en mémoire : profils, droits admin, amis, blocages et Messenger, avec un WebSocket local. Le stockage des médias est simulé en mémoire. Aucun compte réel, identifiant Cognito ni secret NodeWorld n’est nécessaire. Ce n’est ni une copie complète de l’API NodeWorld VR ni une recette du SSO.

## Démarrer

Prérequis : Node.js 24 et npm, OpenSSL dans le PATH, un PostgreSQL local sur `127.0.0.1` et une **base dédiée jetable** appelée `nodefriends_demo` ou `nodefriends_demo_…`. Ne pas utiliser un tunnel vers un serveur ni une base contenant des données réelles.

1. Crée la base locale, par exemple `createdb -h 127.0.0.1 -U postgres nodefriends_demo`.
2. Dans le projet, installe les dépendances avec `npm ci`.
3. Démarre :
   ```sh
   NODEFRIENDS_DEMO_DATABASE_URL='postgresql://postgres:TON_MOT_DE_PASSE_LOCAL@127.0.0.1:5432/nodefriends_demo' npm run demo:nodeworld
   ```
   Sous PowerShell, définis d’abord `$env:NODEFRIENDS_DEMO_DATABASE_URL = 'postgresql://…'`, puis lance `npm run demo:nodeworld`.
4. Ouvre l’adresse `https://127.0.0.1:…/__demo` affichée dans le terminal. Le navigateur peut demander d’accepter le certificat auto-signé généré pour cette session locale ; n’accepte que pour l’adresse locale affichée.
5. Choisis un compte. Pour faire interagir Alice et Bob en parallèle, utilise deux profils de navigateur différents (deux onglets d’un même profil partagent la session).

| Compte fictif | Droits et données initiales |
| --- | --- |
| Alice | Admin NodeWorld VR, amie de Bob ; publication publique, groupe de démo et conversation avec Bob. |
| Bob | Membre, ami d’Alice ; publication réservée aux amis, accès au groupe et conversation avec Alice. |
| Lina | Membre non amie d’Alice ni de Bob au départ ; utile pour tester demandes d’amitié et refus d’accès. |

Pour revenir sans compte, choisis **Consulter en visiteur** dans le sélecteur. Pour les essais d’admin : **Paramètres → Compte → Gérer les modérateurs** ; les UUID fictifs figurent sur le sélecteur.

Il n’y a pas de route de démo dans le serveur de production : le sélecteur fait partie d’un lanceur de test distinct, lié à `127.0.0.1`. Arrête-le avec Ctrl+C. Les relations et messages simulés repartent de l’état initial au redémarrage. Les données NodeFriends en PostgreSQL persistent ; utilise une nouvelle base de démo si tu veux repartir de zéro. Les médias fictifs en mémoire ne persistent pas. L’export Messenger réel et l’inscription NodeWorld réelle ne sont pas simulés.

## Vérifier

- `npm run test:unit`
- Avec `NODEFRIENDS_DEMO_DATABASE_URL` vers une base jetable : `npm run test:e2e:postgres -- --workers=1 demo-nodeworld.spec.ts`.
