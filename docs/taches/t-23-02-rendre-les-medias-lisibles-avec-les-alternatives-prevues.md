# T-23.02 — Rendre les médias lisibles avec les alternatives prévues

- **Fonctionnalité :** [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Texte alternatif, transcription, WebVTT et correction d’une piste invalide vérifiés en Chromium local ; lecteurs d’écran réels à recetter.
- **Références :** [SPEC-23 · Médias et accessibilité](../specs/spec-23-medias-et-accessibilite.md) · [Sommaire des tâches](README.md)

## Objectif

Rendre les médias lisibles avec les alternatives prévues.

## Périmètre et travail

- **EF-23.3** — **Proposition MVP.** Si un élément échoue ou est refusé, indiquer l’élément concerné et une correction possible sans perdre les médias valides ou le texte.
- **EF-23.6** — **Après MVP.** Étudier la création et l’édition de sous-titres ou transcriptions automatiques séparément, sans promettre de service distant.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

- [ADR-014 · Stockage des médias](../adrs/adr-014-stockage-des-medias.md) : fichiers en stockage compatible S3, métadonnées dans PostgreSQL ; format, fournisseur et diffusion restent ouverts.

## Vérification

- [ ] **CA-23.3** — Étant donné un média refusé et un média valide, quand l’auteur corrige, alors seul l’élément refusé est à remplacer ou retirer.
- [ ] **CA-23.5** — Étant donné un lecteur d’écran, quand un lecteur ou un carrousel reçoit le focus, alors la fonction des commandes et, pour le carrousel, la position sont compréhensibles.

**Recette locale.** Après le refus d’un fichier WebVTT mal formé, l’erreur reste dans le panneau de la vidéo concernée. La piste valide, le texte alternatif, la transcription et le texte du post sont inchangés. Après remplacement du seul fichier invalide, les pistes française et anglaise sont présentes dans le brouillon puis dans le post. Le basculement des pistes est vérifié sous Chromium ; la recette ne vaut pas validation sur lecteur d’écran ni sur appareil physique.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.

[Recette E2E-27](../qualite/e2e/e2e-27.md) · [Vitest](../../tests/media-alternatives.unit.test.ts) · [Playwright](../../tests/e2e-db/media-alternatives.spec.ts).
