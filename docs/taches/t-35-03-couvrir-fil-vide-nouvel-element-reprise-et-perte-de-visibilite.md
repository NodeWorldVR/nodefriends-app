# T-35.03 — Couvrir fil vide, nouvel élément, reprise et perte de visibilité

- **Fonctionnalité :** [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Bêta puis MVP public proposé
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-35 · Composition du fil et cohérence des vues](../specs/spec-35-composition-du-fil.md) · [Sommaire des tâches](README.md)

## Objectif

Couvrir fil vide, nouvel élément, reprise et perte de visibilité.

## Périmètre et travail

- **EF-35.1** — **Confirmé.** Classique, Galerie et Shorts sont trois entrées du Fil d’actualité. Galerie est une mosaïque ; Shorts est un lecteur vertical plein écran.
- **EF-35.2** — **Proposition MVP.** Appliquer l’audience et les restrictions à toutes les vues et au détail : passer de Classique à Galerie ne doit pas élargir les droits.
- **EF-35.3** — **Proposition MVP.** Distinguer les filtres de représentation : Classique peut afficher un post texte seul ; Galerie demande un média éligible ; Shorts demande une vidéo éligible en tant que Short.
- **EF-35.4** — **Bloqué par arbitrage.** Définir les sources et leur priorité : amis uniquement, groupes rejoints, contenus publics recommandés, abonnements si retenus. Aucun algorithme ni ordre n’est acté.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-35.3** — Étant donné un post avec plusieurs médias, quand la tuile est ouverte, alors elle ouvre le détail du bon post et non une publication différente.
- [ ] **CA-35.4** — Étant donné un post devenu privé pour le lecteur, quand il recharge Classique, Galerie ou Shorts, alors il n’y figure plus (proposition).
- [ ] **CA-35.5** — Étant donné une erreur de chargement, quand elle est affichée, alors elle ne se présente pas comme un fil réellement vide (proposition).

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
