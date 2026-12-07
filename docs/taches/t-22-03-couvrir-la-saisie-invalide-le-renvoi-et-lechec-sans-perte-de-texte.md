# T-22.03 — Couvrir la saisie invalide, le renvoi et l’échec sans perte de texte

- **Fonctionnalité :** [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-22 · Brouillons et cycle de publication](../specs/spec-22-brouillons-et-cycle-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Couvrir la saisie invalide, le renvoi et l’échec sans perte de texte.

## Périmètre et travail

- **EF-22.3** — Proposition MVP.** Une publication réussie ouvre son détail et retire le brouillon du parcours de reprise. Une tentative répétée pendant l’envoi ou après perte de la réponse ne crée pas de doublon.
- **EF-22.4** — Proposition MVP.** Si l’envoi échoue ou si un média sélectionné n’est pas prêt, conserver la saisie et permettre de corriger ou de réessayer.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-22.4** — Étant donné une publication en traitement, quand l’auteur répète l’action, alors un seul post et aucun brouillon résiduel sont visibles après succès.
- [ ] **CA-22.5** — Étant donné un échec d’envoi, quand l’auteur revient au formulaire, alors il retrouve le contenu et peut corriger ou réessayer.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
