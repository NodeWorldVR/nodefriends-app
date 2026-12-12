# F-42 — Édition, retrait et changements d’audience

- **Lot indicatif :** MVP public proposé
- **État :** Édition, changement d’audience et corbeille vérifiés sur le banc local.
- **Source de vérité :** [SPEC-42 · Édition, retrait et changements d’audience](../specs/spec-42-edition-et-retrait-publication.md) · [Périmètre du MVP](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Définir les résultats observables quand l’auteur corrige ou retire un post déjà visible.

## Acteurs et contexte

Auteur connecté ; lecteur actuel ou ancien ; modérateur habilité si l’action est une mesure de modération.

## Périmètre fonctionnel et niveau de validation

- **EF-42.1** — **Confirmé.** Le détail présente le choix de visibilité, les réactions et les commentaires ; la maquette ne définit pas les actions du menu contextuel.
- **EF-42.2** — **Confirmé.** Autoriser l’auteur à corriger la légende ou retirer sa publication ; signaler clairement une action de retrait avant confirmation.
- **EF-42.3** — **Confirmé.** Lors d’un changement d’audience autorisé, appliquer la nouvelle visibilité à toutes les surfaces, sans rendre les commentaires publiquement visibles hors de l’audience du post.
- **EF-42.4** — **Confirmé.** Distinguer correction échouée, retrait par l’auteur et retrait décidé en modération. L’auteur ne doit pas voir une édition confirmée si elle ne l’a pas été.
- **EF-42.5** — **Proposition après MVP.** Seuls l’historique public des versions et l’effacement physique restent hors MVP. L’édition du texte et des médias et la restauration dans les 30 jours via la corbeille font partie du MVP (SPEC-42).

> **Arbitrages produit validés.** Le réglage du compte présélectionne Amis ou Public pour les nouveaux posts personnels. La lecture Public est possible sans compte. L’auteur peut modifier le texte, les médias et l’audience d’un post personnel ; un post de groupe conserve la visibilité du groupe et les anciens commentaires ne gagnent pas de nouveaux lecteurs. Un retrait dû à la fermeture de compte suit le parcours et la portée distincts de F-33.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Décisions validées

L’auteur peut corriger le texte et réorganiser, ajouter, retirer ou remplacer les médias après publication. Il peut aussi changer l’audience d’un post personnel, mais un post de groupe garde la visibilité du groupe. Les réactions et commentaires existants sont conservés ; la mention « Modifié » signale la révision.

Rendre un post public ne diffuse pas les commentaires écrits lorsqu’il était réservé aux amis. Ils restent visibles à l’auteur et à ses amis actuels, à condition que ces personnes puissent toujours lire le post. Les nouveaux commentaires suivent l’audience actuelle. Une réponse ne peut pas avoir une audience plus large que le commentaire d’origine.

Après confirmation, retirer le post le masque sur toutes les surfaces, y compris via son ancien lien et les liens de ses médias. Son auteur peut le restaurer depuis la corbeille pendant 30 jours, sous réserve des droits actuels et sans lever une décision de modération. Les originaux restent dans la bibliothèque privée ; la fin du délai n’est pas une promesse d’effacement physique. Les références privées et repartages ne redonnent pas accès tant que l’original est inaccessible.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-42.01](../taches/t-42-01-definir-les-champs-editables-et-la-confirmation-de-retrait.md) | Définir les champs éditables et la confirmation de retrait | Cadrage fonctionnel |
| [T-42.02](../taches/t-42-02-repercuter-correction-retrait-et-changement-daudience-sur-les-surfaces.md) | Répercuter correction, retrait et changement d’audience sur les surfaces | Réalisation / intégration |
| [T-42.03](../taches/t-42-03-recetter-lancienne-vue-lannulation-du-retrait-et-les-favoris.md) | Recetter l’ancienne vue, l’annulation du retrait et les favoris | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](f-22-brouillons-et-cycle-publication.md)
- [F-39 · Liens directs, états d’accès et navigation](f-39-liens-et-perte-acces.md)

**Décisions liées :** [A-01](../taches/t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md), [A-11](../taches/t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

- Quelles modifications autoriser après publication ? Les médias sont-ils remplaçables ? L’audience est-elle modifiable et avec quel effet sur les interactions existantes ?
- L’effacement physique après le délai de restauration reste à cadrer. Les retraits de modération sont traités à part.

## Validation de la fonctionnalité

- [ ] **CA-42.1** — Étant donné un lecteur non autorisé, quand il tente de modifier le post via une ancienne vue, alors la publication ne change pas (proposition).
- [ ] **CA-42.2** — Étant donné une correction qui échoue, quand l’auteur revient au détail, alors la dernière version confirmée ne change pas (proposition).
- [ ] **CA-42.3** — Quand le retrait est annulé à l’étape de confirmation, alors le post reste visible à son audience (proposition).
- [ ] **CA-42.4** — Quand le retrait est confirmé, alors les lecteurs ordinaires n’ouvrent plus le post ni ses contenus associés (proposition).
- [ ] **CA-42.5** — Étant donné un changement d’audience, quand un ancien lecteur hors audience ouvre son favori, alors il n’accède plus à l’original (proposition).

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)
