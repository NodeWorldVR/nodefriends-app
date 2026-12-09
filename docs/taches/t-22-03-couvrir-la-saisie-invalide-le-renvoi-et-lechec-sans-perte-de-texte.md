# T-22.03 — Couvrir la saisie invalide, le renvoi et l’échec sans perte de texte

- **Fonctionnalité :** [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** Consolidation vérifiée en local pour la coupure de publication et le retrait manuel d’un brouillon
- **Références :** [SPEC-22 · Brouillons et cycle de publication](../specs/spec-22-brouillons-et-cycle-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Couvrir la saisie invalide, le renvoi et l’échec sans perte de texte.

## Périmètre et travail

- **EF-22.3 — Confirmé.** La relance explicite sans doublon ouvre le post existant ou publie la même tentative une seule fois.
- **EF-22.4** — Proposition MVP.** Si l’envoi échoue ou si un média sélectionné n’est pas prêt, conserver la saisie et permettre de corriger ou de réessayer.

- Aucun délai d’expiration des brouillons au MVP. Dans **Mes brouillons**, l’auteur peut en supprimer un après confirmation. La bibliothèque et les publications sont inchangées.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-22.4** — Étant donné une publication en traitement, quand l’auteur répète l’action, alors un seul post et aucun brouillon résiduel sont visibles après succès.
- [ ] **CA-22.5** — Étant donné un échec d’envoi, quand l’auteur revient au formulaire, alors il retrouve le contenu et peut corriger ou réessayer.

- [x] [E2E-31](../qualite/e2e/e2e-31.md) : annulation et refus sans droit, version modifiée, confirmation et conservation des fichiers.
- [E2E-30](../qualite/e2e/e2e-30.md) : pertes de réponse avant et après écriture.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
