# T-26.02 — Définir les actions de membre et responsable selon la matrice retenue

- **Fonctionnalité :** [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé
- **État :** À cadrer ou réaliser selon le périmètre validé ; points ouverts à arbitrer
- **Références :** [SPEC-26 · Groupes, adhésion et rôles](../specs/spec-26-groupes-adhesion-et-roles.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les actions de membre et responsable selon la matrice retenue.

## Périmètre et travail

- **EF-26.3** — Proposition MVP.** Une personne hors d’un groupe restreint ne voit pas ses contributions privées, même si sa fiche est visible dans **Découvrir** ou si elle possède un lien direct.
- **EF-26.4** — Proposition MVP.** Prévoir des droits distincts entre la participation ordinaire et la gestion du groupe. Les libellés, pouvoirs exacts et modalités de délégation ne sont pas validés.
- **EF-26.6** — Après MVP.** Étudier demande d’adhésion, approbation, rôles intermédiaires et transfert de propriété après cadrage des pouvoirs.

- Décision appliquée : Réserver les publications aux membres et les admissions aux responsables. Un responsable peut retirer du contenu de son groupe sans suspendre l’accès NodeFriends.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-07 · Comment entre-t-on dans un groupe ?](./t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-26.2** — Étant donné une invitation valide, quand son destinataire l’accepte deux fois, alors l’adhésion ne figure qu’une fois et l’invitation n’est plus en attente.
- [ ] **CA-26.4** — Étant donné un groupe restreint découvrable, quand un non-membre ouvre un lien vers une contribution réservée, alors il ne voit pas son contenu.
- [ ] **CA-26.5** — Étant donné une adhésion terminée, quand la personne actualise le groupe et sa liste, alors les contributions réservées et l’entrée membre ne sont plus accessibles.

- [ ] **Recette de l’arbitrage** — Un membre ordinaire publie mais ne traite pas une demande ; un responsable habilité la traite et ne peut pas suspendre l’accès de plateforme.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
