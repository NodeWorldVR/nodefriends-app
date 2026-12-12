# F-16 — Inscription et accès

- **Lot indicatif :** Socle bêta sur invitation ; identité validée, SSO à recetter
- **État :** Non commencé dans le projet documentaire ; architecture validée ; réalisation et recette staging à faire.
- **Source de vérité :** [SPEC-16 · Inscription et accès](../specs/spec-16-inscription-et-acces.md) · [Périmètre du MVP](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre de rejoindre NodeFriends avec le compte commun géré par NodeWorld VR, sans ressaisie des identifiants si une session NodeWorld VR valide est déjà ouverte.

## Acteurs et contexte

- Visiteur sans session, arrivant sur l’accueil public ou un lien qui nécessite une session.
- Membre disposant d’un compte NodeWorld VR et autorisé à accéder à NodeFriends.
- Les écrans « Créer un compte » et « Connexion » du site NodeWorld VR servent de référence ; aucun nouveau visuel n’est demandé pour ces deux pages.

## Périmètre fonctionnel et niveau de validation

- **EF-16.1** — **Confirmé.** « Créer un compte » et « Connexion » mènent au parcours du compte commun, géré par NodeWorld VR. Aucun mot de passe distinct n’est créé sur NodeFriends.
- **EF-16.2** — **Proposition MVP.** Quand l’accès réussit, le membre voit le fil ou revient à sa destination si elle reste autorisée. Sans session, une destination réservée affiche l’invitation à se connecter sans révéler son contenu.
- **EF-16.3** — **Proposition MVP.** Un accès refusé ou interrompu laisse la personne hors session, montre un message exploitable et permet de réessayer ou de revenir à l’accueil. Le message ne confirme pas l’existence d’un compte à un tiers.
- **EF-16.4** — **Confirmé.** Se déconnecter dans NodeFriends ferme sa session seulement, sans déconnecter NodeWorld VR. Après actualisation, les vues réservées ne montrent aucun contenu privé ; une nouvelle connexion peut être demandée explicitement.
- **EF-16.5** — **Confirmé ; à recetter.** Le MVP doit réutiliser une session NodeWorld VR valide sans ressaisir ses identifiants. Le raccordement OIDC au client Cognito existant choisi pour NodeFriends reste à vérifier avec de vrais comptes e-mail/mot de passe et Discord. Aucun staging n’est lancé pour l’instant.

> **Arbitrages produit validés.** L’accès membre à la bêta nécessite une invitation NodeFriends en plus du compte commun. Une personne en liste d’attente du jeu VR est admissible si invitée ; l’invitation ne l’admet pas au jeu.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-16.01](../taches/t-16-01-reprendre-les-reperes-visuels-dinscription-et-de-connexion-nodeworld.md) | Reprendre les repères visuels d’inscription et de connexion NodeWorld | Cadrage et réalisation |
| [T-16.02](../taches/t-16-02-definir-et-raccorder-le-parcours-dacces-retenu.md) | Définir et raccorder le parcours d’accès retenu | Réalisation / intégration |
| [T-16.03](../taches/t-16-03-couvrir-deconnexion-expiration-et-reprise-dacces.md) | Couvrir déconnexion, expiration et reprise d’accès | Recette / consolidation |
| [T-16.04](../taches/t-16-04-lancer-la-demo-locale-nodeworld-et-nodefriends.md) | Lancer et recetter la démo locale des deux fronts | Outil de recette locale |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- Aucun.

**Décisions liées :** [A-02](../taches/t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

- Recetter le SSO en staging par e-mail/mot de passe et Discord, l’invitation d’un compte en attente du jeu et la séparation des accès.
- Détails de l’invitation, du retour et de l’expiration de session.

## Validation de la fonctionnalité

- [ ] **CA-16.1** — Étant donné l’accueil validé, quand le visiteur choisit « Créer un compte » ou « Connexion », alors il rejoint le parcours du compte commun ; NodeFriends ne lui demande pas de créer un mot de passe séparé.
- [ ] **CA-16.2** — Étant donné un lien réservé ouvert sans session, quand la personne ouvre le lien, alors elle est invitée à se connecter et ne voit ni le texte ni le média réservé.
- [ ] **CA-16.3** — Étant donné une connexion réussie après ouverture d’un lien, quand la destination est autorisée, alors la personne la retrouve ; si elle ne l’est plus, une issue vers le fil est proposée.
- [ ] **CA-16.4** — Étant donné deux échecs d’accès de même catégorie pour un compte inconnu et un compte connu, quand le résultat est affiché, alors le message ne permet pas de les distinguer et propose de réessayer.
- [ ] **CA-16.5** — Étant donné les deux services ouverts, quand le membre se déconnecte dans NodeFriends puis actualise une page réservée, alors la session NodeWorld VR reste ouverte et aucun contenu privé NodeFriends ne s’affiche sans nouvelle connexion.

- [ ] **CA-16.6** — En staging, étant donné un utilisateur déjà connecté à NodeWorld VR, quand il ouvre NodeFriends dans le même navigateur, alors il n’a pas à ressaisir ses identifiants. Exécuter séparément avec un compte e-mail/mot de passe et un compte Discord sans mot de passe NodeWorld.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Un compte commun en liste d’attente du jeu, invité par NodeFriends, accède à la bêta sans obtenir l’accès au jeu.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)

- [ADR-010 · Identité et SSO](../adrs/adr-010-identite-et-sso.md)
- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)
