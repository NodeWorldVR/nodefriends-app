# T-20.01 — Définir la matrice auteur, ami, autre membre, invité et groupe

- **Fonctionnalité :** [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta ; Public et défaut Amis validés, règles complémentaires ouvertes
- **État :** Matrice des publications personnelles établie ; poursuite après décision sur les cas ouverts
- **Références :** [SPEC-20 · Droits et audiences des contenus](../specs/spec-20-droits-et-audiences.md) · [Sommaire des tâches](README.md)

## Objectif

Définir la matrice auteur, ami, autre membre, invité et groupe.

## Périmètre et travail

- **EF-20.1** — **Confirmé.** La création présente un sélecteur d’audience ; l’exemple Lisbonne est réglé sur « Amis » et le détail du même post indique « Amis ». La valeur initiale Amis est confirmée indépendamment de la maquette.
- **EF-20.5** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Mettre en œuvre Public lisible hors session, Amis initial et mini-profil public selon A-01/A-11 ; traiter l’accès aux posts des groupes ouverts hors session à part.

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

Le détail, le fil et les médias ne donnent jamais un droit différent. Le droit d’accès n’implique ni indexation, ni aperçu externe, ni droit d’interagir. Les données d’identité restent gérées par NodeWorld et le blocage peut produire une absence indifférenciée plutôt qu’un indicateur exposant l’autre personne.

### Contraintes d’intégration

- Le [détail NodeWorld du profil](https://github.com/NodeWorldVR/nodeworldvr-api/blob/b9750ea3c3a413a26601107c9f8d0dd628fe6b94/src/routes/profiles.ts) requiert un compte admis à un canal NodeWorld. Il distingue les amitiés et les demandes ; un blocage sortant est marqué `blocked`, et un blocage entrant peut renvoyer 404. Un 403 ou une erreur API ne prouve pas l’absence de blocage. Ni une demande locale non transmise ni une erreur de service ne donne de droit « Amis ».
- Ne pas passer un jeton d’auteur au visiteur ni publier le profil complet. La source publique des trois champs du mini-profil reste à confirmer ; les maquettes ne prouvent pas qu’une route existe.
- Groupe privé : être extérieur au groupe ne donne jamais accès aux publications de ce groupe. La lecture par un non-membre d’un groupe ouvert, les audiences supplémentaires et les modifications d’audience après publication demeurent hors de cette matrice.

## Vérification

- [ ] **CA-20.1** — Étant donné la création du post Lisbonne réglée sur « Amis », quand le détail du même exemple s’affiche, alors il indique « Amis ».
- [ ] **CA-20.3** — Étant donné une demande d’ami en attente, quand le destinataire ouvre un lien vers un post « Amis » de l’autre membre, alors la demande ne lui donne pas accès.

- [ ] **Recette de l’arbitrage** — Sans compte, un lecteur accède à Public mais ne voit pas un post Amis ; ces droits ne fixent ni l’indexation ni les interactions.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
