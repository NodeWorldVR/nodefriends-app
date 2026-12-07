# T-30.01 — Donner aux personnes habilitées un parcours de revue

- **Fonctionnalité :** [F-30 · Modération et recours](../fonctionnalites/f-30-moderation-et-recours.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** MVP : modération humaine et recours simple
- **État :** À préparer ; mise en œuvre et recette non réalisées
- **Références :** [SPEC-30 · Modération et recours](../specs/spec-30-moderation-et-recours.md) · [Sommaire des tâches](README.md)

## Objectif

Donner aux personnes habilitées un parcours de revue.

## Périmètre et travail

- **EF-30.1** — **Proposition MVP :** Seule une personne habilitée peut consulter la file de dossiers et exercer les actions explicitement autorisées pour son périmètre. Un rôle de modération de groupe n’ouvre pas par défaut les dossiers globaux ou privés.
- **EF-30.2** — **Proposition MVP :** Distinguer correctement dossier reçu, dossier en examen et dossier statué. Une personne habilitée peut clore sans action, ou appliquer une mesure prévue par la politique produit avec un motif compréhensible.
- **EF-30.5** — **Confirmé dès le MVP :** Permettre au membre habilité à contester de soumettre un recours lié à une décision existante. Distinguer maintien, révision et rétablissement ; ne jamais élargir une audience préexistante lorsque le contenu est rétabli.

- Décision appliquée : La revue est humaine ; limiter le responsable à son groupe, l’équipe NodeFriends traite le hors-groupe et les situations graves.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)
- [A-08 · Qui modère, avec quels pouvoirs et quel recours ?](./t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)
- [A-12 · Quels rôles et publics pour la première ouverture ?](./t-00-12-faire-valider-a-12-quels-roles-et-publics-pour-la-premiere-ouverture.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-30.1** — **Étant donné** que une personne membre ordinaire est connectée, **quand** elle ouvre ou recherche un dossier interne, **alors** elle n’obtient ni l’existence du dossier ni son contenu.
- [ ] **CA-30.2** — **Étant donné** que un modérateur agit sur un groupe sans mandat global, **quand** il cherche un autre dossier hors groupe, **alors** aucune donnée hors périmètre n’est exposée.

- [ ] **Recette de l’arbitrage** — Un responsable tente de revoir une affaire hors de son groupe : accès refusé.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
