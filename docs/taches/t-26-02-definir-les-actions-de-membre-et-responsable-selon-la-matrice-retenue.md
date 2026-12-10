# T-26.02 — Définir les actions de membre et responsable selon la matrice retenue

- **Fonctionnalité :** [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta
- **État :** Droits de l’adhérent et du responsable recettés localement
- **Références :** [SPEC-26 · Groupes, adhésion et rôles](../specs/spec-26-groupes-adhesion-et-roles.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les actions de membre et responsable selon la matrice retenue.

## Périmètre et travail

- **EF-26.3** — **Confirmé.** Une personne hors d’un groupe restreint ne voit pas ses contributions privées, même si sa fiche est visible dans **Découvrir** ou si elle possède un lien direct.
- **EF-26.4** — **Confirmé.** Prévoir des droits distincts entre la participation ordinaire et la gestion du groupe. Le responsable gère les admissions et la modération ordinaire de son groupe, sans suspension de plateforme.
- **EF-26.6** — **Périmètre retenu.** Demandes et approbations sont incluses. La passation couvre les règles déjà validées avec la fermeture de compte ; aucun rôle intermédiaire supplémentaire n’est décidé.

- Décision appliquée : Réserver les publications aux membres et les admissions aux responsables. Un responsable peut retirer du contenu de son groupe sans suspendre l’accès NodeFriends.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-07 · Comment entre-t-on dans un groupe ?](./t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-26.2** — Étant donné une invitation valide, quand son destinataire l’accepte deux fois, alors l’adhésion ne figure qu’une fois et l’invitation n’est plus en attente.
- [x] **CA-26.4** — Étant donné un groupe restreint découvrable, quand un non-membre ouvre un lien vers une contribution réservée, alors il ne voit pas son contenu.
- [x] **CA-26.5** — Étant donné une adhésion terminée, quand la personne actualise le groupe et sa liste, alors les contributions réservées et l’entrée membre ne sont plus accessibles.

- [x] **Recette de l’arbitrage** — Un membre ordinaire publie mais ne traite pas une demande ; un responsable habilité la traite et ne peut pas suspendre l’accès de plateforme.

**Recette locale.** Un adhérent accède au formulaire et publie, mais ne voit pas la file des demandes et ne peut pas traiter une vraie demande en attente. Le responsable peut la traiter. Le scénario de modération vérifie qu’un responsable peut masquer le contenu ciblé dans son groupe mais ne peut pas suspendre un compte NodeFriends. Les contrôles de lien et de départ sont vérifiés dans la suite Groupes.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
