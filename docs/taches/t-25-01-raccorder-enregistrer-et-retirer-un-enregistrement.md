# T-25.01 — Raccorder Enregistrer et retirer un enregistrement

- **Fonctionnalité :** [F-25 · Enregistrés et partage](../fonctionnalites/f-25-enregistres-et-partage.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Liste privée, lien d’ouverture et retrait par compte vérifiés localement
- **Références :** [SPEC-25 · Enregistrés et partage](../specs/spec-25-enregistres-et-partage.md) · [Sommaire des tâches](README.md)

## Objectif

Raccorder Enregistrer et retirer un enregistrement.

## Périmètre et travail

- **EF-25.1** — **Confirmé.** Le détail de publication présente **Partager** et une action de marque-page ; **Enregistrés** existe dans la navigation PC.
- **EF-25.2** — **Confirmé.** Enregistrer et retirer un post de sa liste personnelle ; montrer le changement sur la commande. Cette action ne republie pas le contenu.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-25.1** — Étant donné un lecteur autorisé, quand il enregistre puis ouvre **Enregistrés**, alors une entrée mène au post.
- [x] **CA-25.2** — Étant donné deux lecteurs ayant enregistré le même post, quand l’un le retire, alors la liste de l’autre ne change pas.

**Recette locale.** Deux comptes autorisés enregistrent la même publication. L’un retire son enregistrement et conserve ses autres entrées ; l’autre retrouve la même publication dans sa propre liste et l’ouvre via son lien. L’enregistrement est propre au compte, pas à l’audience du post.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
