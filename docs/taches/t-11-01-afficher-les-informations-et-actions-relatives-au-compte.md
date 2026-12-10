# T-11.01 — Afficher les informations et actions relatives au compte

- **Fonctionnalité :** [F-11 · Paramètres : Compte](../fonctionnalites/f-11-parametres-compte.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** MVP public proposé ; sous-options à arbitrer
- **État :** Identifiants du compte commun raccordés et vérifiés en local
- **Références :** [SPEC-11 · Paramètres : Compte](../specs/spec-11-parametres-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher les informations et actions relatives au compte.

## Périmètre et travail

- **EF-11.1** — Lire le nom d’utilisateur et, si renseignée, l’adresse e-mail auprès de NodeWorld VR, uniquement pour le titulaire connecté. Aucun stockage dupliqué. Le mot de passe et la double authentification restent côté NodeWorld VR ; les sessions locales sont traitées dans T-11.02.

## Dépendances et décisions

- [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-11.1** — Aucun secret n’est affiché. E-mail absent, mauvais titulaire et service indisponible sont couverts par [la recette locale](../../tests/e2e-db/session-management.spec.ts).

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
