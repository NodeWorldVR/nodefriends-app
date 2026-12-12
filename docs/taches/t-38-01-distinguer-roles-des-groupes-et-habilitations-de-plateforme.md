# T-38.01 — Distinguer rôles des groupes et habilitations de plateforme

- **Fonctionnalité :** [F-38 · Rôles, exploitation et suivi des actions sensibles](../fonctionnalites/f-38-roles-et-exploitation.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle de confiance avant ouverture
- **État :** Gestion des habilitations raccordée ; actions de modération et recette réelle à faire
- **Références :** [SPEC-38 · Rôles, exploitation et suivi des actions sensibles](../specs/spec-38-roles-et-exploitation.md) · [Sommaire des tâches](README.md)

## Objectif

Distinguer rôles des groupes et habilitations de plateforme.

## Périmètre et travail

- **EF-38.1** — **Confirmé.** Séparer responsabilités de groupe et de plateforme. Un rôle de groupe ne suffit pas pour administrer les autres groupes ou les comptes.
- **EF-38.4** — **Confirmé pour les habilitations.** Les admins NodeWorld modèrent et peuvent ajouter ou retirer un modérateur local depuis Paramètres → Compte. Les modérateurs locaux ne gèrent pas cette liste. Le recours et les détails d’exploitation restent à cadrer.

- Décision appliquée : Distinguer responsables de groupe et équipe NodeFriends ; la suspension d’accès NodeFriends est du seul ressort de cette équipe.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- [F-30 · Modération et recours](../fonctionnalites/f-30-moderation-et-recours.md)
- [A-08 · Qui modère, avec quels pouvoirs et quel recours ?](./t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)
- [A-12 · Quels rôles et publics pour la première ouverture ?](./t-00-12-faire-valider-a-12-quels-roles-et-publics-pour-la-premiere-ouverture.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-38.1** — Quand un responsable de groupe tente de décider sur un autre groupe, alors son rôle local ne l’y autorise pas (proposition).
- [ ] **CA-38.2** — Quand un rôle est retiré, alors les actions réservées ne réussissent pas depuis un écran déjà ouvert (proposition).

- [x] **Recette locale des habilitations** — Le compte admin voit l’écran et peut ajouter ou retirer un UUID ; un responsable de groupe ou un modérateur ajouté n’a pas accès à cet écran. Une mutation est refusée quand NodeWorld ne confirme plus le statut admin, même si l’écran est encore ouvert.

- [ ] **Recette de l’arbitrage** — Une action de retrait dans le groupe est possible pour son responsable ; la suspension de plateforme lui est refusée.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
