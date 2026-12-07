# T-17.03 — Recetter les cas d’échec et le sort des contenus concernés

- **Fonctionnalité :** [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- **Type :** Recette
- **Lot indicatif :** MVP public proposé
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-17 · Cycle de vie du compte](../specs/spec-17-cycle-de-vie-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter les cas d’échec et le sort des contenus concernés.

## Périmètre et travail

- **EF-17.2** — **Proposition MVP.** L’écran distingue les données de compte des données du profil et ne montre au membre que ses propres informations. Une édition décrit ce qui est modifié, indique le succès seulement après prise en compte et affiche les erreurs à côté de la donnée concernée.
- **EF-17.3** — **Proposition MVP.** Une action de fermeture, si retenue au MVP, affiche avant confirmation ce que deviennent l’accès, le profil et les contenus. Annuler la confirmation ne change ni l’accès ni les données.
- **EF-17.4** — **Bloqué par arbitrage.** Il faut décider si le compte peut être désactivé temporairement, supprimé ou réactivé ; qu’advient-il des publications, groupes, commentaires et messages ; et quels états doivent être visibles aux autres.
- **EF-17.5** — **Proposition après MVP.** Permettre une demande de copie des données avec suivi et résultat destiné exclusivement au membre concerné, si l’export n’est pas retenu au premier lot.

## Dépendances et décisions

- [T-17.01 · Définir les transitions entre états du compte](./t-17-01-definir-les-transitions-entre-etats-du-compte.md)
- [T-17.02 · Relier la fermeture aux droits d’accès et à ses retours](./t-17-02-relier-la-fermeture-aux-droits-dacces-et-a-ses-retours.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-17.3** — Étant donné un champ de compte modifiable, quand le membre saisit une valeur refusée, alors l’écran décrit le problème et n’indique pas de succès.
- [ ] **CA-17.4** — Étant donné une fermeture disponible, quand le membre annule après lecture des conséquences, alors le compte reste dans l’état initial.
- [ ] **CA-17.5** — Étant donné un export terminé, quand un autre membre tente d’accéder au résultat, alors celui-ci ne lui est pas présenté.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
