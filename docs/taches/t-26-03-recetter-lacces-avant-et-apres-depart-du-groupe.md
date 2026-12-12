# T-26.03 — Recetter l’accès avant et après départ du groupe

- **Fonctionnalité :** [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta
- **État :** Perte d’accès après départ du groupe privé vérifiée localement
- **Références :** [SPEC-26 · Groupes, adhésion et rôles](../specs/spec-26-groupes-adhesion-et-roles.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter l’accès avant et après départ du groupe.

## Périmètre et travail

- **EF-26.2** — **Confirmé.** Une invitation vise une personne et un groupe. Seule la personne visée peut l’accepter ou la refuser. Après acceptation valide, le groupe entre dans **Mes groupes**.
- **EF-26.3** — **Confirmé.** Une personne hors d’un groupe restreint ne voit pas ses contributions privées, même si sa fiche est visible dans **Découvrir** ou si elle possède un lien direct.
- **EF-26.4** — **Confirmé.** Prévoir des droits distincts entre la participation ordinaire et la gestion du groupe. Le responsable gère les admissions et la modération ordinaire de son groupe, sans suspension de plateforme.

- Décision appliquée : En quittant le groupe privé, perdre l’accès de membre sans suppression automatique de ses anciennes publications.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [T-26.01 · Définir les états d’adhésion, demande, invitation et sortie](./t-26-01-definir-les-etats-dadhesion-demande-invitation-et-sortie.md)
- [T-26.02 · Définir les actions de membre et responsable selon la matrice retenue](./t-26-02-definir-les-actions-de-membre-et-responsable-selon-la-matrice-retenue.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-07 · Comment entre-t-on dans un groupe ?](./t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-26.3** — Étant donné une invitation retirée, quand son ancien destinataire tente de l’accepter, alors il reste non membre.
- [x] **CA-26.4** — Étant donné un groupe restreint découvrable, quand un non-membre ouvre un lien vers une contribution réservée, alors il ne voit pas son contenu.
- [x] **CA-26.5** — Étant donné une adhésion terminée, quand la personne actualise le groupe et sa liste, alors les contributions réservées et l’entrée membre ne sont plus accessibles.

- [x] **Recette de l’arbitrage** — Comparer un ancien post depuis le compte sortant et depuis un membre restant après le départ : inaccessible pour le premier, pas effacé pour le second.

**Recette locale.** Après le départ, actualiser une publication privée déjà ouverte donne une page neutre. La fiche du groupe reste dans Découvrir mais disparaît de Mes groupes et ne montre plus les contributions. Les anciens liens et médias sont refusés, les favoris encore autorisés restent. La contribution du membre sortant n’est pas effacée : un membre restant peut encore l’ouvrir. L’invitation retirée est refusée par le scénario T-26.01.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
