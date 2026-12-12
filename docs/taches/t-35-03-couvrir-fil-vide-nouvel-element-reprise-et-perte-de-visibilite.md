# T-35.03 — Couvrir fil vide, nouvel élément, reprise et perte de visibilité

- **Fonctionnalité :** [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Bêta puis MVP public proposé
- **État :** Vérifié en local : nouveautés, ordre, reprise de position, perte d’accès et pannes partielle ou totale
- **Références :** [SPEC-35 · Composition du fil et cohérence des vues](../specs/spec-35-composition-du-fil.md) · [Sommaire des tâches](README.md)

## Objectif

Couvrir fil vide, nouvel élément, reprise et perte de visibilité.

## Périmètre et travail

- **EF-35.1** — **Confirmé.** Classique, Galerie et Shorts sont trois entrées du Fil d’actualité. Galerie est une mosaïque ; Shorts est un lecteur vertical plein écran.
- **EF-35.2** — **Proposition MVP.** Appliquer l’audience et les restrictions à toutes les vues et au détail : passer de Classique à Galerie ne doit pas élargir les droits.
- **EF-35.3** — **Proposition MVP.** Distinguer les filtres de représentation : Classique peut afficher un post texte seul ; Galerie demande un média éligible ; Shorts demande une vidéo éligible en tant que Short.
- **EF-35.4** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : au MVP, insertion chronologique des publications éligibles. Classique et Galerie signalent les nouveautés via un bouton, sans défilement ni rechargement automatiques. Après ouverture d’un post depuis Classique, « Retour au fil » reprend la lecture à la même position dans le même onglet et avec le même compte. En cas d’indisponibilité du fil, afficher « Fil indisponible » et « Réessayer », sans cache ni faux état vide. Ne pas modifier le fonctionnement ordinaire de Shorts ni implémenter la mise en avant ultérieure.

## Dépendances et décisions

- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-35.3** — Étant donné un post avec plusieurs médias, quand la tuile est ouverte, alors elle ouvre le détail du bon post et non une publication différente.
- [x] **CA-35.4** — Étant donné un post devenu privé pour le lecteur, quand il recharge Classique, Galerie ou Shorts, alors il n’y figure plus ; vérifié lors de la perte d’adhésion à un groupe privé.
- [x] **CA-35.5** — Le fil vide, la panne de la source Amis et la panne totale se distinguent ; une relance après rétablissement revient au même mode.

- [x] **CA-35.8** — Détecter seulement les nouveautés éligibles par mode. Ne rien insérer avant le clic et préserver la position de lecture pendant l’attente. Revérifier les droits au clic. [Playwright](../../tests/e2e-db/follows.spec.ts).

- [x] **CA-35.9** — Retour à la même position après rechargement du post et sur une page plus ancienne. Sans lien ouvert depuis Classique dans cet onglet, retour ordinaire au fil. [Playwright](../../tests/e2e-db/follows.spec.ts).

- [x] **Recette de l’arbitrage** — Créer plusieurs publications autorisées à des instants distincts ; après rafraîchissement, les plus récentes apparaissent avant les anciennes dans chaque mode éligible.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
