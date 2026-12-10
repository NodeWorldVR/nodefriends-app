# T-35.02 — Appliquer les droits au contenu et aux aperçus des trois modes

- **Fonctionnalité :** [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Bêta puis MVP public proposé
- **État :** Raccordé et vérifié localement sur les trois modes
- **Références :** [SPEC-35 · Composition du fil et cohérence des vues](../specs/spec-35-composition-du-fil.md) · [Sommaire des tâches](README.md)

## Objectif

Appliquer les droits au contenu et aux aperçus des trois modes.

## Périmètre et travail

- **EF-35.2** — **Confirmé.** Appliquer l’audience et les restrictions à toutes les vues et au détail : passer de Classique à Galerie ne doit pas élargir les droits.
- **EF-35.3** — **Confirmé.** Distinguer les filtres de représentation : Classique peut afficher un post texte seul ; Galerie demande un média éligible ; Shorts demande une vidéo éligible en tant que Short.

- Décision appliquée : Filtrer droits et formats avant affichage ; un changement de mode ne fait pas entrer automatiquement des contenus hors réseau.

## Dépendances et décisions

- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-04 · D’où viennent les publications du premier fil ?](./t-00-04-faire-valider-a-04-dou-viennent-les-publications-du-premier-fil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-35.2** — Étant donné un post texte seul visible, quand le membre ouvre la Galerie, alors aucune tuile sans média n’est présentée pour ce post.
- [x] **CA-35.3** — Étant donné un post avec plusieurs médias, quand la tuile est ouverte, alors elle ouvre le détail du bon post et non une publication différente.
- [x] **CA-35.4** — Étant donné un post devenu privé pour le lecteur, quand il recharge Classique, Galerie ou Shorts, alors il n’y figure plus.

- [x] **Recette de l’arbitrage** — Dans chaque mode, un contenu provenant d’un groupe rejoint et devenu inaccessible disparaît sans laisser d’aperçu ; le lien direct est refusé. [Playwright sur PostgreSQL local](../../tests/e2e-db/follows.spec.ts).

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
