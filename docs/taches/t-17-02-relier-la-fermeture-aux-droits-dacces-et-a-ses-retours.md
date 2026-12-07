# T-17.02 — Relier la fermeture aux droits d’accès et à ses retours

- **Fonctionnalité :** [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** À préparer ; mise en œuvre et recette non réalisées
- **Références :** [SPEC-17 · Cycle de vie du compte](../specs/spec-17-cycle-de-vie-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Relier la fermeture aux droits d’accès et à ses retours.

## Périmètre et travail

- **EF-17.2** — **Proposition MVP.** L’écran distingue les données de compte des données du profil et ne montre au membre que ses propres informations. Une édition décrit ce qui est modifié, indique le succès seulement après prise en compte et affiche les erreurs à côté de la donnée concernée.
- **EF-17.3** — **Proposition MVP.** L’action de fermeture affiche avant confirmation ce que deviennent l’accès, le profil et les contenus. Annuler la confirmation ne change ni l’accès ni les données.
- **EF-17.4** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Présenter l’export avant fermeture et distinguer annulation de la confirmation et annulation pendant les 30 jours après fermeture.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

Le compte commun est géré par NodeWorld VR. Ne pas assimiler la fermeture d’un accès NodeFriends à la suppression du compte commun ; les modalités de rétention et d’annulation restent à définir.

## Vérification

- [ ] **CA-17.2** — Étant donné un champ de compte modifiable, quand le membre enregistre une valeur acceptée puis rouvre l’écran, alors cette valeur est affichée.
- [ ] **CA-17.3** — Étant donné un champ de compte modifiable, quand le membre saisit une valeur refusée, alors l’écran décrit le problème et n’indique pas de succès.
- [ ] **CA-17.4** — Étant donné une fermeture disponible, quand le membre annule après lecture des conséquences, alors le compte reste dans l’état initial.

- [ ] **Recette de l’arbitrage** — Annuler la confirmation ne change rien ; confirmer retire les contenus de l’affichage et déclenche la fenêtre prévue.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
