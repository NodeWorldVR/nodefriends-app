# T-11.03 — Relier export et suppression à leurs parcours distincts

- **Fonctionnalité :** [F-11 · Paramètres : Compte](../fonctionnalites/f-11-parametres-compte.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** MVP
- **État :** Parcours distincts raccordés et vérifiés localement ; services réels non testés
- **Références :** [SPEC-11 · Paramètres : Compte](../specs/spec-11-parametres-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Relier export et suppression à leurs parcours distincts.

## Périmètre et travail

- [Interface et vérification · EF-11.2 · CA-11.2](../specs/spec-11-parametres-compte.md#interface-et-vérification)

- **EF-11.2** — Le téléchargement des données et la suppression du compte apparaissent dans une section distincte. La fermeture devient définitive après le délai d’annulation de 30 jours.

- Décision appliquée : Distinguer export et fermeture de l’accès **NodeFriends**, avec 30 jours pour annuler ; ne toucher ni au compte commun ni à l’historique Messenger.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-11.2** — Ouvrir Compte ne déclenche aucune fermeture. Expliquer le délai de 30 jours et le maintien de NodeWorld VR et de Messenger avant confirmation.

- [x] **Recette locale** — Consulter Compte ne lance ni export ni fermeture. Préparer l’archive, ouvrir puis annuler la confirmation, et fermer explicitement NodeFriends. Le contenu NodeFriends disparaît et l’export déjà demandé peut aboutir. [Playwright](../../tests/e2e-db/account-closure.spec.ts).
- [ ] **Recette réelle** — Vérifier l’accès aux services NodeWorld VR et Messenger sur un environnement autorisé ; aucun changement apporté à leurs services.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
