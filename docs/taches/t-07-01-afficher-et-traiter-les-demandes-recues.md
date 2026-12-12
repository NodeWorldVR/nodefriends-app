# T-07.01 — Afficher et traiter les demandes reçues

- **Fonctionnalité :** [F-07 · Amis](../fonctionnalites/f-07-amis.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Écran et actions vérifiés localement ; recette NodeWorld réelle en attente
- **Références :** [SPEC-07 · Amis](../specs/spec-07-amis.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher et traiter les demandes reçues.

## Périmètre et travail

- **EF-07.1** — Séparer « Demandes d’amis » et « Mes amis ». Les demandes visibles proposent « Accepter » ou « Refuser ».

## Dépendances et décisions

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-07.1** — Une demande refusée n’ajoute pas le demandeur à « Mes amis » ; une demande acceptée n’est plus en attente.

Sur les demandes reçues, « Accepter » et « Refuser » sont disponibles sur la ligne de la demande, pas dans la liste des amis. Après un refus le demandeur n’apparaît pas dans « Mes amis ». Après acceptation, la demande disparaît des deux listes d’attente et les deux membres se voient dans « Mes amis ». Recette Playwright SSR avec PostgreSQL et API NodeWorld simulée.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
