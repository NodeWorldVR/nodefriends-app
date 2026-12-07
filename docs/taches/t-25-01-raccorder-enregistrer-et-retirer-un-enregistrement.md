# T-25.01 — Raccorder Enregistrer et retirer un enregistrement

- **Fonctionnalité :** [F-25 · Enregistrés et partage](../fonctionnalites/f-25-enregistres-et-partage.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** MVP public proposé
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-25 · Enregistrés et partage](../specs/spec-25-enregistres-et-partage.md) · [Sommaire des tâches](README.md)

## Objectif

Raccorder Enregistrer et retirer un enregistrement.

## Périmètre et travail

- **EF-25.1** — Confirmé.** Le détail de publication présente **Partager** et une action de marque-page ; **Enregistrés** existe dans la navigation PC.
- **EF-25.2** — Proposition MVP.** Enregistrer et retirer un post de sa liste personnelle ; montrer le changement sur la commande. Cette action ne republie pas le contenu.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-25.1** — Étant donné un lecteur autorisé, quand il enregistre puis ouvre **Enregistrés**, alors une entrée mène au post.
- [ ] **CA-25.2** — Étant donné deux lecteurs ayant enregistré le même post, quand l’un le retire, alors la liste de l’autre ne change pas.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
