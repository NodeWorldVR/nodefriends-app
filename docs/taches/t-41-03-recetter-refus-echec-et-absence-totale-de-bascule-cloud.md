# T-41.03 — Recetter refus, échec et absence totale de bascule cloud

- **Fonctionnalité :** [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)
- **Type :** Recette
- **Lot indicatif :** Après le lancement, quand l’affinage local est prêt dans les trois modes
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-41 · IA locale : disponibilité, choix et indisponibilité](../specs/spec-41-ia-locale-cycle-et-garde-fous.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter refus, échec et absence totale de bascule cloud.

## Périmètre et travail

- **EF-41.1** — **Confirmé.** L’IA éventuelle fonctionne exclusivement en local via l’API Prompt de Chrome, sans bascule cloud. Le reste du réseau doit rester utilisable.
- **EF-41.3** — **Proposition pour le lot qui affichera le réglage.** Distinguer modèle à télécharger, téléchargement ou préparation en cours, modèle prêt et échec. Ne pas lancer le téléchargement à la seule ouverture du réglage.

- Décision appliquée : Ne pas appeler un service distant en cas d’incompatibilité, de refus ou d’échec ; préserver l’accès aux trois modes.

## Dépendances et décisions

- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)

- [T-41.01 · Cadrer le premier usage IA et son lot sans l’imposer](./t-41-01-cadrer-le-premier-usage-ia-et-son-lot-sans-limposer.md)
- [T-41.02 · Distinguer modèle absent, téléchargement, préparation et prêt](./t-41-02-distinguer-modele-absent-telechargement-preparation-et-pret.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-41.1** — Étant donné un appareil non compatible, quand la page s’ouvre, alors le téléchargement est indisponible et l’accordéon ouvert par défaut.
- [ ] **CA-41.2** — Étant donné un appareil compatible, quand la page s’ouvre, alors l’accordéon est fermé et la page n’affiche pas de badge.
- [ ] **CA-41.4** — Quand le local échoue, alors aucun service IA distant n’est offert en remplacement et le membre peut utiliser le fil.
- [ ] **CA-41.5** — Étant donné un modèle en préparation, quand le téléchargement atteint sa fin mais que le modèle n’est pas prêt, alors l’interface ne prétend pas qu’il est déjà utilisable (proposition).

- [ ] **Recette de l’arbitrage** — Simuler un échec du modèle après opt-in : les trois modes restent utilisables, sans requête vers une IA distante.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
