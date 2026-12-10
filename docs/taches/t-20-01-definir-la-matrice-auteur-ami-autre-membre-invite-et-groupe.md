# T-20.01 — Définir la matrice auteur, ami, autre membre, invité et groupe

- **Fonctionnalité :** [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta
- **État :** Matrice MVP documentée ; intégration recettée en local
- **Références :** [SPEC-20 · Droits et audiences des contenus](../specs/spec-20-droits-et-audiences.md) · [Sommaire des tâches](README.md)

## Objectif

Définir la matrice auteur, ami, autre membre, invité et groupe.

## Périmètre et travail

- **EF-20.1** — **Confirmé.** La création présente un sélecteur d’audience ; l’exemple Lisbonne est réglé sur « Amis » et le détail du même post indique « Amis ». La valeur initiale Amis est confirmée indépendamment de la maquette.
- **EF-20.5** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Mettre en œuvre Public personnel lisible hors session, Amis en l’absence de préférence et mini-profil public selon A-01/A-11. Les groupes ouverts exigent une session, mais pas d’adhésion pour lire.

## Dépendances et décisions

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)
- [A-07 · Comment entre-t-on dans un groupe ?](./t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Matrice applicable aux publications personnelles

| Situation du lecteur | Audience Amis | Audience Public par lien |
| --- | --- | --- |
| Auteur connecté | Autorisé | Autorisé |
| Relation d’amitié confirmée, sans blocage | Autorisé | Autorisé |
| Non-ami ou demande encore en attente, sans blocage | Refusé | Autorisé |
| Visiteur sans compte | Refusé | Autorisé |
| Blocage entre auteur et lecteur connecté | Refusé | Refusé |
| Relation nécessaire non vérifiable | Refusé | Refusé |

Le détail, le fil et les médias ne donnent jamais un droit différent. Le droit d’accès n’implique ni indexation, ni aperçu externe, ni droit d’interagir. Les données d’identité restent gérées par NodeWorld et le blocage peut produire une absence indifférenciée plutôt qu’un indicateur exposant l’autre personne.

## Matrice applicable aux publications de groupe

| Situation du lecteur | Groupe ouvert | Groupe privé |
| --- | --- | --- |
| Visiteur sans compte | Refusé | Refusé |
| Membre NodeFriends connecté, sans adhésion confirmée | Autorisé | Refusé |
| Adhérent confirmé ou responsable du groupe | Autorisé | Autorisé |
| Auteur ayant quitté le groupe | Autorisé comme non-adhérent | Refusé |
| Blocage avec l’auteur ou relation nécessaire non vérifiable | Refusé | Refusé |

Une demande ou une invitation non acceptée ne vaut pas adhésion. Un groupe ouvert peut être consulté sans adhésion, mais ses posts n'entrent dans le fil du lecteur qu’après adhésion. L’amitié ou l’abonnement ne donne pas accès à un groupe privé.

### Contraintes d’intégration

- Le [détail NodeWorld du profil](https://github.com/NodeWorldVR/nodeworldvr-api/blob/b9750ea3c3a413a26601107c9f8d0dd628fe6b94/src/routes/profiles.ts) requiert un compte admis à un canal NodeWorld. Il distingue les amitiés et les demandes ; un blocage sortant est marqué `blocked`, et un blocage entrant peut renvoyer 404. Un 403 ou une erreur API ne prouve pas l’absence de blocage. Ni une demande locale non transmise ni une erreur de service ne donne de droit « Amis ».
- Ne pas passer un jeton d’auteur au visiteur ni publier le profil complet. Le mini-profil lit la copie minimale autorisée dans NodeFriends, sans appeler l’API NodeWorld en anonyme ; en l’absence d’identité publique le libellé générique est utilisé (ADR-015).
- Modifier l’audience d’un post personnel ne change pas les réglages du groupe ni le plafond des anciens commentaires. Les audiences supplémentaires, l’indexation et les aperçus externes ne sont pas définis par cette matrice.

## Vérification

- [x] **CA-20.1** — Une publication de recette réglée sur « Amis » affiche « Amis » dans le détail ; cette vérification est fonctionnelle et ne valide pas la maquette Lisbonne pixel par pixel.
- [x] **CA-20.3** — Étant donné une demande d’ami en attente, quand le destinataire ouvre un lien vers un post « Amis » de l’autre membre, alors la demande ne lui donne pas accès.

- [x] **Recette de l’arbitrage** — Sans compte, un lecteur accède à Public mais ne voit pas un post Amis ; ces droits ne fixent ni l’indexation ni les interactions.

Les parcours Playwright Amis et Groupes vérifient ces droits sur l’application SSR, avec PostgreSQL local et identité NodeWorld simulée. La matrice ne confirme pas le raccordement réel à NodeWorld.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
