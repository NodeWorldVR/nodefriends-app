# AGENTS.md · NodeFriends

Consignes partagées pour travailler sur NodeFriends. Ce projet de réseau social libre et open source reprend la charte de NodeWorld VR. Le dépôt a été amorcé par la documentation et les maquettes : vérifier l’état réel du code avant d’annoncer une fonctionnalité disponible.

## Avant de modifier le dépôt

1. Lire le [sommaire de la documentation](docs/README.md) et identifier le ticket dans le [backlog](docs/taches/README.md). Lire sa fiche, la [fonctionnalité](docs/fonctionnalites/README.md), la [spécification](docs/specs/README.md) et les ADR liés. Pour une interface, ouvrir la [maquette approuvée](docs/maquettes/README.md) correspondant au parcours et au format d’écran.
2. Prendre le [registre des arbitrages](docs/produit/arbitrages.md) et les [ADR](docs/adrs/README.md) comme références pour les décisions validées. Une maquette ne tranche pas les comportements invisibles ; un scénario de test n’est ni une nouvelle exigence ni une preuve d’exécution.
3. Ne pas inventer de décision produit ou technique. Si une règle est absente, ambiguë, contradictoire ou marquée comme proposition, poser une question ciblée avant d’implémenter la partie concernée. Continuer les parties indépendantes et laisser les choix ouverts explicitement.
4. Limiter le changement au périmètre demandé. Ne pas écraser le travail présent, publier de secrets, modifier l’infrastructure ou déployer en production au titre d’une simple tâche locale.

## Socle validé

- **Application :** React Router v8 en Framework Mode avec SSR, React et TypeScript. Un seul serveur Node.js 24 LTS exécute SSR et logique métier, en modules séparés. Gestionnaire : npm avec `package-lock.json`. Pas de Next.js, de dépendance à Vercel ni d’API métier NodeFriends à déployer séparément au MVP.
- **Données et déploiement :** PostgreSQL dédié à NodeFriends + Prisma, sans duplication des comptes ou profils et sans modification de `nodeworldvr-api` ; Docker portable ; fichiers médias dans un stockage objet compatible S3 et métadonnées dans PostgreSQL. Vérifier les droits de lecture sur le média lui-même, y compris via lien direct. Ne pas choisir d’hébergeur, de fournisseur S3 ou de stratégie de diffusion par défaut.
- **Identité :** compte commun géré par NodeWorld VR. SSO dès le MVP via OIDC/Cognito, à valider en staging séparément pour e-mail/mot de passe et Discord. Une déconnexion NodeFriends ne ferme que sa propre session ; un rafraîchissement ne doit pas reconnecter sans action volontaire.
- **Messagerie :** réutiliser l’API et le WebSocket existants de Messenger, sans seconde base de conversations. Même historique et mêmes règles : échange direct entre amis, demande entre non-amis, fil accepté utilisable après la fin de l’amitié sauf blocage. Tester le comportement dans les deux clients.
- **Session :** stockage côté serveur dans PostgreSQL NodeFriends ; cookie Secure et HttpOnly limité à un identifiant opaque. La durée et l’admission bêta sont séparées de la vérification d’identité.
- **Tests :** Vitest pour les tests unitaires, Playwright pour les E2E selon l’[ADR-011](docs/adrs/adr-011-react-router-ssr-et-serveur.md). Les versions non validées, la configuration et la CI restent à décider.
- **Autres choix ouverts :** licence précise, codecs et transcodage, paramètres de classement et de rétention. Ne pas interpréter un choix ouvert comme une autorisation d’ajouter une dépendance ou un service par défaut.

## Règles à préserver

- **Navigation :** rail desktop à gauche prolongé jusqu’en bas, aucune navigation globale en pied sur PC ; barre basse sur mobile uniquement. Pas de double menu de paramètres, pas de cartes imbriquées. Le libellé de la catégorie est « Médias ». Sur l’accueil, GitHub est un lien discret, pas un bouton principal « Voir le code source ».
- **Fil d’actualité :** trois modes au même niveau, sans sous-onglets : Classique en liste, Galerie en mosaïque, Shorts en vidéo verticale plein écran avec défilement vertical, sans navigation globale persistante. Lancement chronologique : posts propres, amis, comptes dont l’abonnement est accepté et groupes rejoints, selon droits et formats. Une publication Public hors réseau ne s’y ajoute pas automatiquement. La future mise en avant peut changer l’ordre sans retirer de contenu éligible.
- **IA :** pas de réglage ni de téléchargement au lancement. Afficher le réglage quand l’affinage local est prêt dans les trois modes. Opt-in, Chrome Prompt API, aucun traitement IA distant. Après livraison, aucun badge ; accordéon sous le bouton de téléchargement, fermé si compatible, ouvert sinon.
- **Public et Amis :** audience Amis présélectionnée à la création, modifiable avant publication. Un post explicitement Public est lisible sans compte ; le mini-profil public se limite au nom affiché, au pseudo et à l’avatar. Ne pas en déduire une règle d’indexation ou d’interaction anonyme.
- **Blocage :** coupe l’amitié, les nouvelles demandes et les nouveaux messages dans les deux sens. Masque profils et posts entre comptes connectés, même dans un groupe commun. Historique Messenger conservé en lecture seule ; déblocage sans recréation automatique de l’amitié.
- **Groupes et modération :** groupes ouverts à adhésion directe ; groupes privés découvrables sans leurs publications, sur demande ou invitation. Seuls les membres publient ; quitter ne supprime pas automatiquement les posts. Modération humaine, responsable limité à son groupe, suspension NodeFriends réservée à l’équipe ; recours sans révéler le signalant.
- **Bêta et fermeture :** bêta sur invitation, y compris pour un compte en attente du jeu VR, sans lui ouvrir le jeu. Export NodeFriends avant fermeture ; possibilité d’annuler pendant 30 jours. La fermeture ne supprime ni le compte NodeWorld VR ni l’historique Messenger.
- **Médias du MVP :** suivre l’[ADR-020](docs/adrs/adr-020-medias-du-mvp.md) : 10 photos JPEG/PNG/WebP maximum par post, 10 Mo par photo ; musique MP3/M4A, 10 min et 50 Mo ; vidéo classique MP4, 5 min et 250 Mo ; Short MP4, 90 s et 150 Mo, vertical 9:16. Les limites s’appliquent ensemble ; ne pas supposer de codecs ou de conversion automatique.

## Workflow de réalisation : boucle de validation

Appliquer ce workflow à chaque demande qui modifie le code applicatif.

1. **Partir de la demande initiale.** Identifier le ticket, le comportement attendu et les critères à vérifier. Clarifier seulement les points qui empêchent d’avancer, sans inventer de décision.
2. **Écrire ou modifier le code** pour répondre à la demande.
3. **Écrire ou adapter les tests unitaires avec Vitest** pour couvrir le comportement et les régressions concernées.
4. **Écrire ou adapter les tests E2E avec Playwright** pour couvrir le parcours utilisateur affecté.
5. **Exécuter les deux suites concernées**, unitaires puis E2E, sur la même version du code.
6. **Si tout passe**, arrêter la boucle et rendre compte des vérifications effectuées.
7. **Si un test échoue**, diagnostiquer la cause, corriger le code et revenir à l’étape 2. Revoir la couverture, puis relancer les deux suites. Répéter jusqu’à ce qu’elles passent.

Ne pas supprimer, ignorer ou affaiblir un test pour obtenir un résultat vert. Corriger le test seulement s’il ne traduit pas l’exigence validée. Un test non exécuté, ignoré ou bloqué par un environnement manquant ne compte pas comme un succès : traiter le blocage si possible, sinon le consigner sans déclarer la tâche terminée. Une modification documentaire seule ne déclenche pas cette boucle ; vérifier ses liens et sa cohérence.

## Vérification et mise à jour des documents

1. Relier le changement au ticket `T-xx.yy`, à ses exigences `EF-xx.y` et critères `CA-xx.y`, puis aux cas CT/E2E concernés dans le [dossier qualité](docs/qualite/README.md). Préserver les identifiants, les formats Markdown existants et les sommaires. Ne clôturer que les tickets effectivement traités ; garder le Kanban cohérent si l’état d’un ticket change.
2. Choisir le niveau qui prouve la règle : Vitest pour la logique isolée (par exemple audiences et limites média), Playwright pour les parcours de bout en bout sur l’application démarrée. Utiliser les commandes réellement présentes dans le dépôt ; si elles n’existent pas, ne pas annoncer un test exécuté.
3. Pour les intégrations, distinguer simulation et staging réel : E2E-02 pour le SSO e-mail et Discord, E2E-12 pour l’API et le WebSocket Messenger. Utiliser des comptes fictifs isolés. E2E-10 vérifie qu’une nouvelle lecture ou avance dans un média privé ne livre plus de données après perte du droit ; distinguer ces requêtes de ce qui était déjà reçu.
4. Dans le compte rendu, lister les fichiers et tickets concernés, les vérifications réellement effectuées et les cas bloqués ou non exécutés. Si une décision est explicitement validée, mettre à jour l’ADR concerné (avec diagramme Mermaid si applicable), la spec, les tâches et la recette qui en dépendent. Ne pas présenter une proposition comme validée.
