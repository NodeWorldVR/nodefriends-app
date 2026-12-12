# T-05.01 — Construire le détail desktop et mobile autour du carrousel

- **Fonctionnalité :** [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Détail connecté vérifié en local sur ordinateur et mobile
- **Références :** [SPEC-05 · Détail d’une publication](../specs/spec-05-detail-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Construire le détail desktop et mobile autour du carrousel.

## Périmètre et travail

- [Interface et vérification · EF-05.3 · CA-05.1](../specs/spec-05-detail-publication.md#interface-et-vérification)

- **EF-05.1** — Le détail affiche auteur, date relative, visibilité, légende et média ; un carrousel montre sa position et ses commandes.
- **EF-05.2** — Sur PC, le média est à gauche, les interactions et commentaires à droite. Sur mobile, ils sont sous le média dans une seule colonne.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-05.2** — Le compteur et le média affiché évoluent ensemble ; pas de colonne latérale de commentaires sur mobile.

Sur une publication réelle de recette avec photos, Playwright vérifie l’auteur, la date, l’audience et la légende. À 1440 px, les réactions et les commentaires sont à droite du média ; à 393 px, ils sont dessous, dans une seule colonne sans débordement horizontal. Les dix positions du compteur suivent le média visible. Recette Chromium locale avec base PostgreSQL et stockage simulés. Les variantes déconnectées ne sont pas modifiées.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
