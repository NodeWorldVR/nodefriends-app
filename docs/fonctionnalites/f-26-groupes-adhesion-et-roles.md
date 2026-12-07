# F-26 — Groupes, adhésion et rôles

- **Lot indicatif :** MVP public proposé
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-26 · Groupes, adhésion et rôles](../specs/spec-26-groupes-adhesion-et-roles.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Définir un parcours d’invitation et de participation sans confondre découverte d’un groupe et accès à ses contenus.

## Acteurs et contexte

Membre NodeFriends connecté, invité, membre d’un groupe et personne chargée de sa gestion. Les rôles et pouvoirs ci-dessous sont une proposition, pas un acquis des maquettes.

## Périmètre fonctionnel et niveau de validation

- **EF-26.1** — Confirmé.** **Groupes** propose **Mes groupes**, **Découvrir**, **Rechercher un groupe**, **Ouvrir**, la création et les invitations en attente.
- **EF-26.2** — Proposition MVP.** Une invitation vise une personne et un groupe. Seule la personne visée peut l’accepter ou la refuser. Après acceptation valide, le groupe entre dans **Mes groupes**.
- **EF-26.3** — Proposition MVP.** Une personne hors d’un groupe restreint ne voit pas ses contributions privées, même si sa fiche est visible dans **Découvrir** ou si elle possède un lien direct.
- **EF-26.4** — Proposition MVP.** Prévoir des droits distincts entre la participation ordinaire et la gestion du groupe. Les libellés, pouvoirs exacts et modalités de délégation ne sont pas validés.
- **EF-26.5** — Proposition MVP.** Lorsqu’une adhésion prend fin, mettre à jour **Mes groupes** et retirer les accès réservés aux membres, sans exposer de contenus sur un écran déjà ouvert après actualisation.
- **EF-26.6** — Après MVP.** Étudier demande d’adhésion, approbation, rôles intermédiaires et transfert de propriété après cadrage des pouvoirs.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-26.01](../taches/t-26-01-definir-les-etats-dadhesion-demande-invitation-et-sortie.md) | Définir les états d’adhésion, demande, invitation et sortie | Cadrage fonctionnel |
| [T-26.02](../taches/t-26-02-definir-les-actions-de-membre-et-responsable-selon-la-matrice-retenue.md) | Définir les actions de membre et responsable selon la matrice retenue | Cadrage fonctionnel |
| [T-26.03](../taches/t-26-03-recetter-lacces-avant-et-apres-depart-du-groupe.md) | Recetter l’accès avant et après départ du groupe | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)

**Décisions liées :** [A-07](../taches/t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

**Bloqué par arbitrage :** groupes publics/privés/cachés, qui peut créer ou inviter, modalités d’adhésion sans invitation, quittance et exclusion, rôles/permissions définitifs et maquettes de détail. Pas de modèle de gouvernance imposé.

## Validation de la fonctionnalité

- [ ] **CA-26.1** — Étant donné l’écran **Groupes**, quand on change d’onglet, alors **Mes groupes** et **Découvrir** sont distincts.
- [ ] **CA-26.2** — Étant donné une invitation valide, quand son destinataire l’accepte deux fois, alors l’adhésion ne figure qu’une fois et l’invitation n’est plus en attente.
- [ ] **CA-26.3** — Étant donné une invitation retirée, quand son ancien destinataire tente de l’accepter, alors il reste non membre.
- [ ] **CA-26.4** — Étant donné un groupe restreint découvrable, quand un non-membre ouvre un lien vers une contribution réservée, alors il ne voit pas son contenu.
- [ ] **CA-26.5** — Étant donné une adhésion terminée, quand la personne actualise le groupe et sa liste, alors les contributions réservées et l’entrée membre ne sont plus accessibles.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
