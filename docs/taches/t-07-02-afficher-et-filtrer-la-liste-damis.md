# T-07.02 — Afficher et filtrer la liste d’amis

- **Fonctionnalité :** [F-07 · Amis](../fonctionnalites/f-07-amis.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-07 · Amis](../specs/spec-07-amis.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher et filtrer la liste d’amis.

## Périmètre et travail

- **EF-07.1** — Séparer « Demandes d’amis » et « Mes amis ». Les demandes visibles proposent « Accepter » ou « Refuser ».
- **EF-07.2** — Distinguer la recherche de personnes et la recherche dans la liste de ses amis. Un contact peut présenter un raccourci « Message ».

## Dépendances et décisions

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-07.2** — La recherche d’un ami ne montre pas des personnes absentes de la liste des amis.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
