# Ouvrir la démo NodeFriends sur téléphone avec Render

Cette démo temporaire expose **une seule URL HTTPS**, protégée par un code avant d’afficher le site. Elle utilise le vrai formulaire du front NodeWorld VR et le serveur NodeFriends, mais ni Cognito, ni la base ni l’API de NodeWorld VR. Elle ne sert pas de recette staging ou de production.

## Préparer dans Render

Depuis le tableau de bord Render, avec un compte autorisé à connecter GitHub :

1. Crée un PostgreSQL **Free** dans une région de ton choix. Nomme la **base** `nodefriends_demo_render` (pas seulement le service). Retire les adresses autorisées à se connecter depuis Internet : seul le réseau privé Render est nécessaire. Copie son **Internal Database URL**.
2. Crée un **Web Service** à partir de `NodeWorldVR/nodefriends-app`, sur la branche **`implementation/nodefriends`**, dans la **même région** que la base.
3. Choisis l’environnement **Docker** et l’instance **Free**. Laisse la racine du dépôt comme contexte, choisis `./Dockerfile.render-demo` pour le Dockerfile, `/__health` pour le contrôle de santé et désactive les déploiements automatiques. Ne configure pas de commande de démarrage personnalisée.
4. Dans **Environment**, ajoute `NODEFRIENDS_DEMO_DATABASE_URL` avec l’URL interne copiée et `NODEFRIENDS_DEMO_ACCESS_PASSWORD` avec un code **aléatoire** dédié à la démo, d’au moins 24 caractères. Ne réutilise pas de mot de passe personnel.
5. Le front `NodeWorldVR/app` est privé. Sur GitHub, crée un [jeton à accès fin](https://github.com/settings/personal-access-tokens/new), expirant rapidement, limité à ce dépôt, avec **Contents: Read-only**. Dans Render, ajoute sa valeur sous **Secret Files**, fichier `nodeworld_front_token` (pas comme variable d’environnement). Si l’organisation impose une approbation, autorise le jeton avant le build. Le fichier est monté ponctuellement par BuildKit pour récupérer la révision du front épinglée ; il n’est pas copié dans l’image du service. Render peut toutefois monter le fichier en cours d’exécution ; NodeFriends ne le lit pas. Après le dernier build, retire le fichier de Render et révoque le jeton.
6. Lance le déploiement. Une fois le service sain, ouvre l’URL `https://<nom-du-service>.onrender.com` sur ton téléphone et saisis le code d’accès. N’envoie pas la chaîne PostgreSQL ni le jeton dans un chat ou un ticket.

[Hébergement gratuit Render](https://render.com/docs/free) · [Secrets Docker Render](https://render.com/docs/docker-secrets) · [Connexion PostgreSQL Render](https://render.com/docs/postgresql-creating-connecting)

## Tester

- Dans **Paramètres → Fil d’actualité**, la personnalisation est désactivée par défaut. Après activation, elle démarre à 10 consultations distinctes sur 30 jours, sur cet appareil. Le Short vertical de démonstration est un exemple de lecture, pas une preuve d’IA native.
- Dans **Paramètres → Intelligence artificielle**, le modèle de Chrome reste facultatif. Sur Android le bouton de téléchargement est désactivé, et l’accordéon explique les prérequis. La mise en avant simple ne dépend pas de Gemini Nano.

- **Connexion** ouvre le vrai formulaire de NodeWorld VR sur la même adresse. Comptes fictifs : `alice@example.test` (admin), `bob@example.test` et `lina@example.test`. Leur mot de passe fictif commun est `Demo-NodeFriends-2026!`.
- Avec Alice, tu peux tester le seuil sans créer de publication : active le réglage, ouvre dix publications différentes du fil, puis regarde le compteur dans **Paramètres → Fil d’actualité**.
- Alice et Bob sont amis. Lina permet de vérifier qu’une publication réservée aux amis n’est pas lisible par un autre membre. Les espaces de navigation privée ou des profils distincts permettent de séparer les sessions.
- Inscription, Discord, récupération de mot de passe et services du jeu VR ne sont pas simulés. Ne clique pas sur les liens vers un service réel pour essayer ces parcours. N’entre ni données personnelles ni secrets.
- Le plan gratuit veille après 15 minutes sans trafic et la base gratuite expire après 30 jours. Après un redémarrage, ressaisis si nécessaire le code et reconnecte-toi ; les messages et médias simulés en mémoire repartent de l’état initial. Supprime les deux ressources et révoque le jeton lorsque tu as terminé.

## Vérification locale sans compte Render

Depuis NodeFriends avec Node.js 24, les dépendances des deux dépôts installées et une [base locale jetable](demo-nodeworld.md) neuve :

```sh
node scripts/build-demo-render-front.mjs ../app /tmp/nodefriends-demo-client
NODEFRIENDS_RENDER_TEST_CLIENT=/tmp/nodefriends-demo-client \
  NODEFRIENDS_DEMO_DATABASE_URL='postgresql://postgres:MOT_DE_PASSE_LOCAL@127.0.0.1:5432/nodefriends_demo_render_test' \
  npm run test:e2e:postgres -- --workers=1 demo-render.spec.ts
```

Le test simule un écran de téléphone et vérifie le verrou d’accès, le vrai formulaire et le retour vers NodeFriends, sans appeler de service extérieur. Ce n’est pas un déploiement Render.
