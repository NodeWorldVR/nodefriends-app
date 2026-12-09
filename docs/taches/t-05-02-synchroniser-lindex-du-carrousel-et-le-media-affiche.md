# T-05.02 — Synchroniser l’index du carrousel et le média affiché

- **Fonctionnalité :** [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Carrousel photo du détail vérifié localement.
- **Références :** [SPEC-05 · Détail d’une publication](../specs/spec-05-detail-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Synchroniser l’index du carrousel et le média affiché.

## Périmètre et travail

- **EF-05.1** — Le détail affiche auteur, date relative, visibilité, légende et média ; un carrousel montre sa position et ses commandes.
- **EF-05.2** — Sur PC, le média est à gauche, les interactions et commentaires à droite. Sur mobile, ils sont sous le média dans une seule colonne.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-05.1** — Sur PC et mobile, la même publication conserve son auteur, sa légende, son audience et l’ordre des trois médias.
- [ ] **CA-05.2** — Le compteur et le média affiché évoluent ensemble ; pas de colonne latérale de commentaires sur mobile.

**Recette locale.** Le détail montre la première photo dans l’ordre enregistré, le compteur et les commandes précédente/suivante. Aucun bloc média n’apparaît sur un post texte seul. Le lien du média revérifie ses droits séparément.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
