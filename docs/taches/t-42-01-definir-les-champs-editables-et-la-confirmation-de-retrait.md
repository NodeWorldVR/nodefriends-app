# T-42.01 — Définir les champs éditables et la confirmation de retrait

- **Fonctionnalité :** [F-42 · Édition, retrait et changements d’audience](../fonctionnalites/f-42-edition-et-retrait-publication.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé
- **État :** Décisions produit validées et consignées
- **Références :** [SPEC-42 · Édition, retrait et changements d’audience](../specs/spec-42-edition-et-retrait-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les champs éditables et la confirmation de retrait.

## Périmètre et travail

- **EF-42.1** — **Confirmé.** Le détail présente le choix de visibilité, les réactions et les commentaires ; la maquette ne définit pas les actions du menu contextuel.
- **EF-42.2** — **Confirmé.** Autoriser l’auteur à corriger la légende ou retirer sa publication ; signaler clairement une action de retrait avant confirmation.
- **EF-42.5** — **Proposition après MVP.** Historique d’édition exposé au public et rétention physique à étudier séparément.

## Dépendances et décisions

L’auteur peut corriger le texte et réorganiser, ajouter, retirer ou remplacer les médias après publication. Il peut aussi changer l’audience d’un post personnel, mais un post de groupe garde la visibilité du groupe. Les réactions et commentaires existants sont conservés ; la mention « Modifié » signale la révision.

Rendre un post public ne diffuse pas les commentaires écrits lorsqu’il était réservé aux amis. Ils restent visibles à l’auteur et à ses amis actuels, à condition que ces personnes puissent toujours lire le post. Les nouveaux commentaires suivent l’audience actuelle. Une réponse ne peut pas avoir une audience plus large que le commentaire d’origine.

Après confirmation, retirer le post le masque sur toutes les surfaces, y compris via son ancien lien et les liens de ses médias. Son auteur peut le restaurer depuis la corbeille pendant 30 jours, sous réserve des droits actuels et sans lever une décision de modération. Les originaux restent dans la bibliothèque privée ; la fin du délai n’est pas une promesse d’effacement physique. Les références privées et repartages ne redonnent pas accès tant que l’original est inaccessible.

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-42.1** — Étant donné un lecteur non autorisé, quand il tente de modifier le post via une ancienne vue, alors la publication ne change pas (proposition).
- [ ] **CA-42.2** — Étant donné une correction qui échoue, quand l’auteur revient au détail, alors la dernière version confirmée ne change pas (proposition).
- [ ] **CA-42.3** — Quand le retrait est annulé à l’étape de confirmation, alors le post reste visible à son audience (proposition).

**Recette locale :** `tests/publication-lifecycle.unit.test.ts` et `tests/e2e-db/publication-lifecycle.spec.ts`. Cette recette utilise PostgreSQL, NodeWorld et le stockage objet simulé.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
