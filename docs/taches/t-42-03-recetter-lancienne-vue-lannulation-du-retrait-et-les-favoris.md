# T-42.03 — Recetter l’ancienne vue, l’annulation du retrait et les favoris

- **Fonctionnalité :** [F-42 · Édition, retrait et changements d’audience](../fonctionnalites/f-42-edition-et-retrait-publication.md)
- **Type :** Recette
- **Lot indicatif :** MVP public proposé
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-42 · Édition, retrait et changements d’audience](../specs/spec-42-edition-et-retrait-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter l’ancienne vue, l’annulation du retrait et les favoris.

## Périmètre et travail

- **EF-42.2** — **Proposition MVP.** Autoriser l’auteur à corriger la légende ou retirer sa publication ; signaler clairement une action de retrait avant confirmation.
- **EF-42.3** — **Proposition MVP.** Lors d’un changement d’audience autorisé, appliquer la nouvelle visibilité à toutes les surfaces, sans rendre les commentaires publiquement visibles hors de l’audience du post.
- **EF-42.4** — **Proposition MVP.** Distinguer correction échouée, retrait par l’auteur et retrait décidé en modération. L’auteur ne doit pas voir une édition confirmée si elle ne l’a pas été.

## Dépendances et décisions

- [T-42.01 · Définir les champs éditables et la confirmation de retrait](./t-42-01-definir-les-champs-editables-et-la-confirmation-de-retrait.md)
- [T-42.02 · Répercuter correction, retrait et changement d’audience sur les surfaces](./t-42-02-repercuter-correction-retrait-et-changement-daudience-sur-les-surfaces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-42.2** — Étant donné une correction qui échoue, quand l’auteur revient au détail, alors la dernière version confirmée ne change pas (proposition).
- [ ] **CA-42.3** — Quand le retrait est annulé à l’étape de confirmation, alors le post reste visible à son audience (proposition).
- [ ] **CA-42.4** — Quand le retrait est confirmé, alors les lecteurs ordinaires n’ouvrent plus le post ni ses contenus associés (proposition).
- [ ] **CA-42.5** — Étant donné un changement d’audience, quand un ancien lecteur hors audience ouvre son favori, alors il n’accède plus à l’original (proposition).

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
