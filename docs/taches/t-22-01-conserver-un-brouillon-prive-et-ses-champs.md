# T-22.01 — Conserver un brouillon privé et ses champs

- **Fonctionnalité :** [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-22 · Brouillons et cycle de publication](../specs/spec-22-brouillons-et-cycle-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Conserver un brouillon privé et ses champs.

## Périmètre et travail

- **EF-22.2** — Proposition MVP.** Un brouillon conserve le texte, l’audience et l’ordre des médias. Seul l’auteur peut le reprendre ; il n’apparaît jamais dans le fil, la galerie ni le profil public.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-22.2** — Étant donné un brouillon avec trois médias, quand l’auteur le reprend, alors texte, audience et ordre sont conservés.
- [ ] **CA-22.3** — Étant donné un brouillon, quand un tiers explore fil, galerie et profil, alors il n’y figure pas.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
