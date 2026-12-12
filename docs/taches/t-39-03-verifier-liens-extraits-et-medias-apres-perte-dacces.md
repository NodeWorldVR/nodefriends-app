# T-39.03 — Vérifier liens, extraits et médias après perte d’accès

- **Fonctionnalité :** [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta ; accès Public validé, interactions invité et indexation ouvertes
- **État :** Recette locale : SSR, Chromium, PostgreSQL jetable et panne contrôlée
- **Références :** [SPEC-39 · Liens directs, états d’accès et navigation](../specs/spec-39-liens-et-perte-acces.md) · [Sommaire des tâches](README.md)

## Objectif

Vérifier liens, extraits et médias après perte d’accès.

## Périmètre et travail

- **EF-39.2** — **Proposition MVP.** L’accès par lien ne crée aucun droit. Le post, son média, son aperçu et ses commentaires suivent la même politique de visibilité.
- **EF-39.3** — **Proposition MVP.** Distinguer session à rétablir, contenu non disponible et panne générale pour les utilisateurs qui peuvent recevoir cette information sans fuite.
- **EF-39.4** — **Proposition MVP.** Un lecteur ayant perdu l’accès depuis un chargement précédent ne peut pas poursuivre une interaction. Il reçoit un retour lisible sans révéler la raison d’un blocage personnel.

- Décision appliquée : Les restrictions effectives valent pour liens directs et médias ; ne pas ajouter de politique d’indexation par défaut.

## Dépendances et décisions

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [T-39.01 · Définir l’ouverture directe selon session et audience](./t-39-01-definir-louverture-directe-selon-session-et-audience.md)
- [T-39.02 · Préserver le retour Galerie sans créer un faux contexte d’entrée](./t-39-02-preserver-le-retour-galerie-sans-creer-un-faux-contexte-dentree.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-39.2** — Étant donné un post réservé à une audience, quand un lecteur hors audience suit son lien, alors il ne voit ni contenu, ni extrait de légende, ni miniature (proposition).
- [x] **CA-39.3** — Étant donné un changement d’audience pendant une consultation, quand le lecteur tente de commenter, alors l’action ne réussit pas sans droit (proposition).
- [x] **CA-39.4** — Étant donné un service temporairement indisponible, quand l’écran reçoit une erreur, alors il n’affirme pas que l’auteur a supprimé la publication (proposition).

- [x] **Recette de l’arbitrage** — Après perte des droits, la copie d’un ancien lien ne donne accès ni au contenu ni à ses médias privés.

## Livrable attendu

[Recette Playwright](../../tests/e2e-db/publication-lifecycle.spec.ts) : passage de Public à Amis avec l’ancien lecteur toujours sur la page, commentaire refusé, lien et média relus sans contenu, puis panne simulée par une base indisponible. Aucun changement de politique d’indexation ou d’aperçu externe.
