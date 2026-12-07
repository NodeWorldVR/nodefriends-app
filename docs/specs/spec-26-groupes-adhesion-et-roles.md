# SPEC-26 — Groupes, adhésion et rôles

## Objectif
Définir un parcours d’invitation et de participation sans confondre découverte d’un groupe et accès à ses contenus.

## Acteurs et préconditions
Membre NodeFriends connecté, invité, membre d’un groupe et personne chargée de sa gestion. Les rôles et pouvoirs ci-dessous sont une proposition, pas un acquis des maquettes.

## Exigences fonctionnelles
- **EF-26.1 — Confirmé.** **Groupes** propose **Mes groupes**, **Découvrir**, **Rechercher un groupe**, **Ouvrir**, la création et les invitations en attente.
- **EF-26.2 — Proposition MVP.** Une invitation vise une personne et un groupe. Seule la personne visée peut l’accepter ou la refuser. Après acceptation valide, le groupe entre dans **Mes groupes**.
- **EF-26.3 — Proposition MVP.** Une personne hors d’un groupe restreint ne voit pas ses contributions privées, même si sa fiche est visible dans **Découvrir** ou si elle possède un lien direct.
- **EF-26.4 — Proposition MVP.** Prévoir des droits distincts entre la participation ordinaire et la gestion du groupe. Les libellés, pouvoirs exacts et modalités de délégation ne sont pas validés.
- **EF-26.5 — Proposition MVP.** Lorsqu’une adhésion prend fin, mettre à jour **Mes groupes** et retirer les accès réservés aux membres, sans exposer de contenus sur un écran déjà ouvert après actualisation.
- **EF-26.6 — Après MVP.** Étudier demande d’adhésion, approbation, rôles intermédiaires et transfert de propriété après cadrage des pouvoirs.

## Parcours principaux
1. Ouvrir **Groupes** ; choisir **Mes groupes** ou **Découvrir** et filtrer par nom.
2. Depuis **Invitations**, consulter les invitations, puis accepter ou refuser dans le parcours proposé.
3. Ouvrir le groupe accepté dans **Mes groupes**. L’action **Créer un groupe** existe dans la maquette ; les champs et modalités de création restent à définir.

## États et cas limites
| Relation | Transition proposée | Résultat attendu |
| --- | --- | --- |
| Pas d’adhésion | Invitation reçue | Invitation en attente, aucun accès réservé créé |
| Invitation en attente | Acceptation valide | Ajout unique à **Mes groupes**, accès membre |
| Invitation en attente | Refus ou retrait | Plus de demande active ; aucun accès accordé |
| Membre | Fin d’adhésion | Retrait des accès et de l’entrée de membre |

| Opération | Non-membre | Membre | Gestionnaire |
| --- | --- | --- | --- |
| Voir les contributions réservées | Non | Oui | Oui |
| Répondre à sa propre invitation valide | Oui | Sans objet | Sans objet |
| Accorder des droits de gestion | Non | Non | À arbitrer |

## Critères d’acceptation
- **CA-26.1 (EF-26.1)** Étant donné l’écran **Groupes**, quand on change d’onglet, alors **Mes groupes** et **Découvrir** sont distincts.
- **CA-26.2 (EF-26.2)** Étant donné une invitation valide, quand son destinataire l’accepte deux fois, alors l’adhésion ne figure qu’une fois et l’invitation n’est plus en attente.
- **CA-26.3 (EF-26.2)** Étant donné une invitation retirée, quand son ancien destinataire tente de l’accepter, alors il reste non membre.
- **CA-26.4 (EF-26.3)** Étant donné un groupe restreint découvrable, quand un non-membre ouvre un lien vers une contribution réservée, alors il ne voit pas son contenu.
- **CA-26.5 (EF-26.4/EF-26.5)** Étant donné une adhésion terminée, quand la personne actualise le groupe et sa liste, alors les contributions réservées et l’entrée membre ne sont plus accessibles.

## Points à valider
**Bloqué par arbitrage :** groupes publics/privés/cachés, qui peut créer ou inviter, modalités d’adhésion sans invitation, quittance et exclusion, rôles/permissions définitifs et maquettes de détail. Pas de modèle de gouvernance imposé.

## Références
Maquette « Groupes » ; [recherche et découverte](spec-24-recherche-et-decouverte.md) ; [enregistrés et partage](spec-25-enregistres-et-partage.md).
