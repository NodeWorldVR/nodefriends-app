# T-22.01 — Conserver un brouillon privé et ses champs

- **Fonctionnalité :** [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Réalisé et vérifié en SSR local, avec PostgreSQL jetable et Chromium
- **Références :** [SPEC-22 · Brouillons et cycle de publication](../specs/spec-22-brouillons-et-cycle-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Conserver un brouillon privé et ses champs.

## Périmètre et travail

- **EF-22.2 — Confirmé.** Un brouillon conserve le texte, l’audience et l’ordre des médias. Seul l’auteur peut le reprendre ; il n’apparaît jamais dans le fil, la galerie ni le profil public.

- L’entrée **Actions → Mes brouillons** ouvre la liste privée et permet de reprendre une rédaction enregistrée. Les brouillons de groupe ne sont listés que si son auteur peut toujours rédiger dans ce groupe.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-22.2** — Étant donné un brouillon avec trois médias, quand l’auteur le reprend, alors texte, audience et ordre sont conservés.
- [ ] **CA-22.3** — Étant donné un brouillon, quand un tiers explore fil, galerie et profil, alors il n’y figure pas.

- [E2E-31](../qualite/e2e/e2e-31.md) : navigation PC/mobile du même compte, isolation de la saisie non enregistrée, refus des sauvegardes et publications obsolètes, refus d’un accès tiers, groupe devenu inaccessible et pagination.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
