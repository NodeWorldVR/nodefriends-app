# T-15.01 — Afficher le réglage IA locale et les conditions près du bouton

- **Fonctionnalité :** [F-15 · Paramètres : Intelligence artificielle locale](../fonctionnalites/f-15-parametres-ia-locale.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Après le lancement, quand l’affinage local est prêt dans les trois modes
- **État :** Après lancement, uniquement quand l’affinage IA locale est prêt dans les trois modes
- **Références :** [SPEC-15 · Paramètres : Intelligence artificielle locale](../specs/spec-15-parametres-ia-locale.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher le réglage IA locale et les conditions près du bouton.

## Périmètre et travail

- **EF-15.2** — Afficher « Télécharger le modèle » et, immédiatement dessous, l’accordéon « Conditions de compatibilité ». Fermé par défaut si compatible, ouvert par défaut sinon.
- **EF-15.4** — Les conditions distinguent appareil, navigateur, espace libre et connexion initiale selon la [documentation Chrome](https://developer.chrome.com/docs/ai/prompt-api#review_the_hardware_requirements). Les 22 Go documentés représentent de l’espace libre, pas la taille du téléchargement.

- Décision appliquée : Le réglage, lorsqu’il sera livré, porte sur l’affinage local facultatif de la mise en avant dans les trois modes. Sa première date d’affichage reste ouverte.

## Dépendances et décisions

- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)

- [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)
- [A-10 · Quel premier usage de l’IA locale ?](./t-00-10-faire-valider-a-10-quel-premier-usage-de-lia-locale.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-15.1** — En compatible, l’accordéon démarre fermé ; en indisponible, il démarre ouvert et le bouton n’est pas actionnable.

- [ ] **Recette de l’arbitrage** — Sans opt-in, vérifier qu’aucun affinage par IA n’est déclenché.

- [ ] **Recette de l’arbitrage** — Au lancement, « Intelligence artificielle » n’apparaît pas dans Paramètres et aucun téléchargement de modèle n’est proposé. Le réglage n’apparaît que lorsque l’affinage local est prêt dans les trois modes.

**Périmètre de la preuve.** Le lancement n’affiche ni ce réglage ni téléchargement de modèle. Aucune invocation de la Prompt API. Voir T-41.01.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
