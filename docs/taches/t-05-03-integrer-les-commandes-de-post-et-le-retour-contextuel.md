# T-05.03 — Intégrer les commandes de post et le retour contextuel

- **Fonctionnalité :** [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** Commandes et retours contextuels vérifiés localement
- **Références :** [SPEC-05 · Détail d’une publication](../specs/spec-05-detail-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer les commandes de post et le retour contextuel.

## Périmètre et travail

- **EF-05.3** — Le lien « Retour à la galerie » est visible lors du parcours depuis Galerie.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-05.1** — Sur PC et mobile, la même publication conserve son auteur, sa légende, son audience et l’ordre des trois médias.
- [x] **CA-05.2** — Le compteur et le média affiché évoluent ensemble ; pas de colonne latérale de commentaires sur mobile.

## Résultats locaux

Depuis Galerie, le détail propose « Retour à la Galerie » sur ordinateur et mobile ; sur ordinateur, le lien reste correct après actualisation. Sur mobile, les commandes du membre et du propriétaire restent disponibles sans changer le retour. Depuis Classique, le détail renvoie à la page et à la position réellement visitées (recette T-35.03). Un lien direct connecté ne simule pas une provenance Galerie, et un visiteur anonyme retourne à l’accueil sans commandes privées. L’accès au contenu est toujours vérifié à sa prochaine lecture.

Les preuves du carrousel et de sa disposition correspondent aux recettes T-05.01 et T-05.02. La recette SSR/Playwright utilise des comptes et des données simulés.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
