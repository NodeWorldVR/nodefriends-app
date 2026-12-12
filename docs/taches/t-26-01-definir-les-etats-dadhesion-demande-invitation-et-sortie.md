# T-26.01 — Définir les états d’adhésion, demande, invitation et sortie

- **Fonctionnalité :** [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta
- **État :** Parcours d’adhésion, demande, invitation et sortie vérifiés localement
- **Références :** [SPEC-26 · Groupes, adhésion et rôles](../specs/spec-26-groupes-adhesion-et-roles.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les états d’adhésion, demande, invitation et sortie.

## Périmètre et travail

- **EF-26.1** — **Confirmé.** **Groupes** propose **Mes groupes**, **Découvrir**, **Rechercher un groupe**, **Ouvrir**, la création et les invitations en attente.
- **EF-26.2** — **Confirmé.** Une invitation vise une personne et un groupe. Seule la personne visée peut l’accepter ou la refuser. Après acceptation valide, le groupe entre dans **Mes groupes**.
- **EF-26.5** — **Confirmé.** Lorsqu’une adhésion prend fin, mettre à jour **Mes groupes** et retirer les accès réservés aux membres, sans exposer de contenus sur un écran déjà ouvert après actualisation.

- Décision appliquée : Groupe ouvert : adhésion directe. Groupe privé : demande ou invitation ; tant qu’aucune admission n’est acquise, le groupe est découvrable sans ses posts.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-07 · Comment entre-t-on dans un groupe ?](./t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-26.1** — Étant donné l’écran **Groupes**, quand on change d’onglet, alors **Mes groupes** et **Découvrir** sont distincts.
- [x] **CA-26.2** — Étant donné une invitation valide, quand son destinataire l’accepte deux fois, alors l’adhésion ne figure qu’une fois et l’invitation n’est plus en attente.
- [x] **CA-26.3** — Étant donné une invitation retirée, quand son ancien destinataire tente de l’accepter, alors il reste non membre.

- [x] **Recette de l’arbitrage** — Suivre trois parcours, adhésion directe, demande privée puis admission, invitation privée acceptée ; vérifier dans chaque cas le passage effectif à membre.

**Recette locale.** Le groupe ouvert permet l’adhésion directe. Un groupe privé exige l’acceptation d’une demande ou d’une invitation valide. Une invitation nominative révoquée ne donne aucun droit. Répéter une acceptation ne crée ni une seconde adhésion ni une demande en attente ; le groupe apparaît une seule fois dans « Mes groupes ». Le lien d’invitation distinct et à usage unique suit sa propre recette.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
