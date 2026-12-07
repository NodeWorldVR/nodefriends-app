# T-41.01 — Cadrer le premier usage IA et son lot sans l’imposer

- **Fonctionnalité :** [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Après le lancement, quand l’affinage local est prêt dans les trois modes
- **État :** À cadrer ou réaliser selon le périmètre validé ; points ouverts à arbitrer
- **Références :** [SPEC-41 · IA locale : disponibilité, choix et indisponibilité](../specs/spec-41-ia-locale-cycle-et-garde-fous.md) · [Sommaire des tâches](README.md)

## Objectif

Cadrer le premier usage IA et son lot sans l’imposer.

## Périmètre et travail

- **EF-41.4** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Opt-in local pour affiner la mise en avant dans les trois modes après le lancement chronologique, sans masquer le reste. Pas de réglage ni de téléchargement de modèle IA au lancement chronologique. Afficher « Intelligence artificielle » uniquement quand l’affinage local de la mise en avant est prêt dans Classique, Galerie et Shorts.

## Dépendances et décisions

- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)

- [A-10 · Quel premier usage de l’IA locale ?](./t-00-10-faire-valider-a-10-quel-premier-usage-de-lia-locale.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] Vérifier le résultat au regard de [SPEC-41 · IA locale : disponibilité, choix et indisponibilité](../specs/spec-41-ia-locale-cycle-et-garde-fous.md#exigences-fonctionnelles) et du périmètre ci-dessus.

- [ ] **Recette de l’arbitrage** — Dans le lot d’affinage, désactiver le réglage puis consulter les trois modes : pas d’IA, pas de mode dédié, contenu autorisé disponible.

- [ ] **Recette de l’arbitrage** — Au lancement, « Intelligence artificielle » n’apparaît pas dans Paramètres et aucun téléchargement de modèle n’est proposé. Le réglage n’apparaît que lorsque l’affinage local est prêt dans les trois modes.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
