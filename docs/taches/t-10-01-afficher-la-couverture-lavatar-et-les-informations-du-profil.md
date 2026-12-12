# T-10.01 — Afficher la couverture, l’avatar et les informations du profil

- **Fonctionnalité :** [F-10 · Profil personnel](../fonctionnalites/f-10-profil.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Affichage personnel raccordé et vérifié localement ; édition, onglets et profil tiers séparés
- **Références :** [SPEC-10 · Profil personnel](../specs/spec-10-profil.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher la couverture, l’avatar et les informations du profil.

## Périmètre et travail

- [Interface et vérification · EF-10.1 · CA-10.2](../specs/spec-10-profil.md#interface-et-vérification)

- **EF-10.1** — Afficher couverture, avatar, nom, description et informations de profil visibles dans la maquette.

## Dépendances et décisions

Le pseudo et l’avatar viennent du compte commun NodeWorld. « Membre depuis » correspond à sa date de création, lue dans la fiche détaillée NodeWorld ; si la date n’est pas accessible, masquer la ligne plutôt qu’afficher une date NodeFriends. Le nom d’affichage, la couverture, la bio, la ville et les centres d’intérêt sont propres à NodeFriends. Cette fiche personnelle et sa couverture ne sont accessibles qu’au titulaire connecté ; les règles de la fiche consultée par d’autres sont séparées (SPEC-18).

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-10.2** — Les contenus masqués par les réglages de visibilité ne sont pas exposés à un tiers.

**Recette locale :** `tests/own-profile.unit.test.ts` et `tests/e2e-db/own-profile.spec.ts`, PC et mobile, NodeWorld et stockage simulés. Couverture et détails affichés à partir de données locales de test ; aucun formulaire d’édition dans ce ticket.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
