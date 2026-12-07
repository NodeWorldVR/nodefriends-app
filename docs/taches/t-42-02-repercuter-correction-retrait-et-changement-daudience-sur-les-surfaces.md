# T-42.02 — Répercuter correction, retrait et changement d’audience sur les surfaces

- **Fonctionnalité :** [F-42 · Édition, retrait et changements d’audience](../fonctionnalites/f-42-edition-et-retrait-publication.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-42 · Édition, retrait et changements d’audience](../specs/spec-42-edition-et-retrait-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Répercuter correction, retrait et changement d’audience sur les surfaces.

## Périmètre et travail

- **EF-42.3** — **Proposition MVP.** Lors d’un changement d’audience autorisé, appliquer la nouvelle visibilité à toutes les surfaces, sans rendre les commentaires publiquement visibles hors de l’audience du post.
- **EF-42.4** — **Proposition MVP.** Distinguer correction échouée, retrait par l’auteur et retrait décidé en modération. L’auteur ne doit pas voir une édition confirmée si elle ne l’a pas été.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-42.4** — Quand le retrait est confirmé, alors les lecteurs ordinaires n’ouvrent plus le post ni ses contenus associés (proposition).
- [ ] **CA-42.5** — Étant donné un changement d’audience, quand un ancien lecteur hors audience ouvre son favori, alors il n’accède plus à l’original (proposition).

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
