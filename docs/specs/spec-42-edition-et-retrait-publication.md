# SPEC-42 — Édition, retrait et changements d’audience

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Définir les résultats observables quand l’auteur corrige ou retire un post déjà visible.

## Acteurs et préconditions

Auteur connecté ; lecteur actuel ou ancien ; modérateur habilité si l’action est une mesure de modération.

## Exigences fonctionnelles

- **EF-42.1** — **Confirmé.** Le détail présente le choix de visibilité, les réactions et les commentaires ; la maquette ne définit pas les actions du menu contextuel.
- **EF-42.2** — **Confirmé.** Autoriser l’auteur à corriger la légende ou retirer sa publication ; signaler clairement une action de retrait avant confirmation.
- **EF-42.3** — **Confirmé.** Lors d’un changement d’audience autorisé, appliquer la nouvelle visibilité à toutes les surfaces, sans rendre les commentaires publiquement visibles hors de l’audience du post.
- **EF-42.4** — **Confirmé.** Distinguer correction échouée, retrait par l’auteur et retrait décidé en modération. L’auteur ne doit pas voir une édition confirmée si elle ne l’a pas été.
- **EF-42.5** — **Proposition après MVP.** Historique d’édition exposé au public et effacement physique restent à étudier séparément.

## Décisions validées

L’auteur peut corriger le texte et réorganiser, ajouter, retirer ou remplacer les médias après publication. Il peut aussi changer l’audience d’un post personnel, mais un post de groupe garde la visibilité du groupe. Les réactions et commentaires existants sont conservés ; la mention « Modifié » signale la révision.

Rendre un post public ne diffuse pas les commentaires écrits lorsqu’il était réservé aux amis. Ils restent visibles à l’auteur et à ses amis actuels, à condition que ces personnes puissent toujours lire le post. Les nouveaux commentaires suivent l’audience actuelle. Une réponse ne peut pas avoir une audience plus large que le commentaire d’origine.

Après confirmation, retirer le post le masque sur toutes les surfaces, y compris via son ancien lien et les liens de ses médias. Son auteur peut le restaurer depuis la corbeille pendant 30 jours, sous réserve des droits actuels et sans lever une décision de modération. Les originaux restent dans la bibliothèque privée ; la fin du délai n’est pas une promesse d’effacement physique. Les références privées et repartages ne redonnent pas accès tant que l’original est inaccessible.

## Parcours principaux

1. L’auteur ouvre son post, corrige un texte puis vérifie la légende publiée (proposition).
2. Le membre qui voyait le post avant une restriction recharge le détail et tente une action (proposition).
3. L’auteur retire un post ; vérifier sa présence dans le détail, les fils, le profil, Enregistrés et les liens déjà envoyés (proposition).

## États et cas limites

- Suppression concurrente pendant une édition ; erreur de correction ; post déjà retiré ; action lancée hors réseau.
- Ne pas décider si les médias déjà téléchargés par un tiers, les citations autonomes et les partages dérivés sont rappelables.
- Si une discussion existante reste conservée selon une règle future, elle ne doit pas réexposer une miniature ou un extrait devenu masqué.

## Critères d’acceptation

- [ ] **CA-42.1** — Étant donné un lecteur non autorisé, quand il tente de modifier le post via une ancienne vue, alors la publication ne change pas.
- [ ] **CA-42.2** — Étant donné une correction qui échoue, quand l’auteur revient au détail, alors la dernière version confirmée ne change pas.
- [ ] **CA-42.3** — Quand le retrait est annulé à l’étape de confirmation, alors le post reste visible à son audience.
- [ ] **CA-42.4** — Quand le retrait est confirmé, alors les lecteurs ordinaires n’ouvrent plus le post ni ses contenus associés.
- [ ] **CA-42.5** — Étant donné un changement d’audience, quand un ancien lecteur hors audience ouvre son favori, alors il n’accède plus à l’original.

## Points à valider

- Historique public des versions et politique d’effacement physique, hors délai de restauration.
- Les effets d’un retrait de modération sont traités à part.

## Références

- [Sommaire des spécifications](README.md)
- [SPEC-04 : creation publication](spec-04-creation-publication.md)
- [SPEC-05 : detail publication](spec-05-detail-publication.md)
- [SPEC-20 : droits et audiences](spec-20-droits-et-audiences.md)
- [SPEC-22 : brouillons et cycle publication](spec-22-brouillons-et-cycle-publication.md)
- [SPEC-25 : enregistres et partage](spec-25-enregistres-et-partage.md)
- [SPEC-30 : moderation et recours](spec-30-moderation-et-recours.md)
- [SPEC-39 : liens et perte acces](spec-39-liens-et-perte-acces.md)
