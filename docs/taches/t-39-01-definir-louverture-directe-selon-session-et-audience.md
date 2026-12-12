# T-39.01 — Définir l’ouverture directe selon session et audience

- **Fonctionnalité :** [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta ; accès Public validé, interactions invité et indexation ouvertes
- **État :** Décision validée, parcours vérifié sous Chromium local
- **Références :** [SPEC-39 · Liens directs, états d’accès et navigation](../specs/spec-39-liens-et-perte-acces.md) · [Sommaire des tâches](README.md)

## Objectif

Définir l’ouverture directe selon session et audience.

## Périmètre et travail

- **EF-39.2** — **Proposition MVP.** L’accès par lien ne crée aucun droit. Le post, son média, son aperçu et ses commentaires suivent la même politique de visibilité.
- **EF-39.4** — **Proposition MVP.** Un lecteur ayant perdu l’accès depuis un chargement précédent ne peut pas poursuivre une interaction. Il reçoit un retour lisible sans révéler la raison d’un blocage personnel.
- **EF-39.5** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Ouvrir Public sans connexion et sans invitation de bêta. Pour les autres audiences, exiger les droits prévus et ne pas révéler le contenu lors d’un refus. Un visiteur déconnecté voit le même écran neutre et le bouton **Connexion** si le contenu n’existe pas, a été retiré ou n’est pas lisible. Aucun auteur, média, extrait ni détail de la restriction n’est révélé. Le lien de connexion conserve le chemin local du détail ; après identification, seuls les liens autorisés peuvent être repris.

## Dépendances et décisions

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-39.2** — Étant donné un post réservé à une audience, quand un lecteur hors audience suit son lien, alors il ne voit ni contenu, ni extrait de légende, ni miniature (proposition).
- [ ] **CA-39.4** — Étant donné un service temporairement indisponible, quand l’écran reçoit une erreur, alors il n’affirme pas que l’auteur a supprimé la publication (proposition).

- [x] **Recette de l’arbitrage** — Le même lien Public est lisible avec et sans session ; un lien Amis transmis à un visiteur hors session ne révèle rien de privé.

## Livrable attendu

[Recette du refus](../../tests/e2e-db/publication-lifecycle.spec.ts) et [aperçu PC/mobile](../../tests/e2e/publication-preview.spec.ts). Une panne détectée (503) présente un message temporaire ; pas de recette d’une panne réelle en staging.
