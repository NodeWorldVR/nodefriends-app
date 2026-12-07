# T-11.03 — Relier export et suppression à leurs parcours distincts

- **Fonctionnalité :** [F-11 · Paramètres : Compte](../fonctionnalites/f-11-parametres-compte.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** MVP public proposé ; sous-options à arbitrer
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-11 · Paramètres : Compte](../specs/spec-11-parametres-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Relier export et suppression à leurs parcours distincts.

## Périmètre et travail

- **EF-11.2** — Le téléchargement des données et la suppression du compte apparaissent dans une section distincte. La suppression est présentée comme définitive.

## Dépendances et décisions

- [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-11.2** — La suppression n’est pas déclenchée par la seule ouverture de Compte ; la conséquence définitive est indiquée.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
