# F-39 — Liens directs, états d’accès et navigation

- **Lot indicatif :** Socle bêta ; lecture Public hors session validée
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-39 · Liens directs, états d’accès et navigation](../specs/spec-39-liens-et-perte-acces.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Garantir un comportement compréhensible lorsqu’un membre suit un lien ou perd une permission.

## Acteurs et contexte

Visiteur non connecté ; membre autorisé ; membre sans droit ; auteur d’un lien partagé.

## Périmètre fonctionnel et niveau de validation

- **EF-39.1** — **Confirmé.** Dans le détail de publication ouvert depuis Galerie, « Retour à la galerie » est présenté ; ce n’est pas un accord sur l’URL ni le comportement hors Galerie.
- **EF-39.2** — **Proposition MVP.** L’accès par lien ne crée aucun droit. Le post, son média, son aperçu et ses commentaires suivent la même politique de visibilité.
- **EF-39.3** — **Proposition MVP.** Distinguer session à rétablir, contenu non disponible et panne générale pour les utilisateurs qui peuvent recevoir cette information sans fuite.
- **EF-39.4** — **Proposition MVP.** Un lecteur ayant perdu l’accès depuis un chargement précédent ne peut pas poursuivre une interaction. Il reçoit un retour lisible sans révéler la raison d’un blocage personnel.
- **EF-39.5** — **Confirmé sur la lecture.** Un post Public est lisible sans connexion. Destination après connexion, aperçus, indexation et interactions hors session restent ouverts.

> **Arbitrages produit validés.** Un lien de post Public est lisible sans compte ; aucun lien ne contourne une audience, le périmètre d’un groupe privé ni un blocage entre deux comptes connectés. Aperçus externes, indexation et interactions invitées restent indépendants.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-39.01](../taches/t-39-01-definir-louverture-directe-selon-session-et-audience.md) | Définir l’ouverture directe selon session et audience | Cadrage fonctionnel |
| [T-39.02](../taches/t-39-02-preserver-le-retour-galerie-sans-creer-un-faux-contexte-dentree.md) | Préserver le retour Galerie sans créer un faux contexte d’entrée | Réalisation / intégration |
| [T-39.03](../taches/t-39-03-verifier-liens-extraits-et-medias-apres-perte-dacces.md) | Vérifier liens, extraits et médias après perte d’accès | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](f-21-blocage-et-masquage.md)

**Décisions liées :** [A-01](../taches/t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md), [A-02](../taches/t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md), [A-03](../taches/t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

- Indexation, autres liens lisibles hors session, aperçus et interactions invitées.
- Destination après reconnexion ou après retour à Galerie.

## Validation de la fonctionnalité

- [ ] **CA-39.1** — Quand le post est ouvert depuis Galerie, alors l’action de retour y mène.
- [ ] **CA-39.2** — Étant donné un post réservé à une audience, quand un lecteur hors audience suit son lien, alors il ne voit ni contenu, ni extrait de légende, ni miniature (proposition).
- [ ] **CA-39.3** — Étant donné un changement d’audience pendant une consultation, quand le lecteur tente de commenter, alors l’action ne réussit pas sans droit (proposition).
- [ ] **CA-39.4** — Étant donné un service temporairement indisponible, quand l’écran reçoit une erreur, alors il n’affirme pas que l’auteur a supprimé la publication (proposition).

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Un visiteur sans session suit le lien d’un post Public et peut le lire ; le même parcours vers un post Amis n’expose ni son contenu ni ses médias.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)
