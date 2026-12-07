# T-11.01 — Afficher les informations et actions relatives au compte

- **Fonctionnalité :** [F-11 · Paramètres : Compte](../fonctionnalites/f-11-parametres-compte.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** MVP public proposé ; sous-options à arbitrer
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-11 · Paramètres : Compte](../specs/spec-11-parametres-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher les informations et actions relatives au compte.

## Périmètre et travail

- **EF-11.1** — La maquette montre l’adresse e-mail, le nom d’utilisateur, le mot de passe, l’authentification à deux facteurs et les sessions actives.

## Dépendances et décisions

- [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-11.1** — Le mot de passe n’est pas affiché en clair.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
