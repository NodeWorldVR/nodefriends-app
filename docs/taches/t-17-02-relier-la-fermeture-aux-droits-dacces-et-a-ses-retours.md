# T-17.02 — Relier la fermeture aux droits d’accès et à ses retours

- **Fonctionnalité :** [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** Fermeture raccordée et vérifiée avec données locales ; SSO réel non recetté
- **Références :** [SPEC-17 · Cycle de vie du compte](../specs/spec-17-cycle-de-vie-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Relier la fermeture aux droits d’accès et à ses retours.

## Périmètre et travail

- **EF-17.2** — **Proposition MVP.** L’écran distingue les données de compte des données du profil et ne montre au membre que ses propres informations. Une édition décrit ce qui est modifié, indique le succès seulement après prise en compte et affiche les erreurs à côté de la donnée concernée.
- **EF-17.3** — **Proposition MVP.** L’action de fermeture affiche avant confirmation ce que deviennent l’accès, le profil et les contenus. Annuler la confirmation ne change ni l’accès ni les données.
- **EF-17.4** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Présenter l’export avant fermeture et distinguer annulation de la confirmation et annulation pendant les 30 jours après fermeture.

## Dépendances et décisions

La fermeture coupe immédiatement l’accès social NodeFriends. Pour annuler, se reconnecter avec NodeWorld VR, puis confirmer explicitement sur l’écran « Fermeture du profil NodeFriends » avant l’échéance. La connexion seule ne réactive pas le profil. L’annulation réaffiche le profil et les contenus selon les droits actuels, sans restaurer les contenus supprimés ou masqués par la modération.

Le seul responsable d’un groupe peut proposer sa reprise à un autre membre. Si personne n’a accepté à la fermeture, le groupe devient immédiatement en lecture seule, sans bloquer la démarche. Le destinataire peut encore accepter pendant les 30 jours et rétablir les échanges du groupe. L’offre prend fin à l’annulation ou à l’échéance. En cas d’annulation de la fermeture, seuls les groupes encore en lecture seule pour cette raison reviennent à leur ancien responsable.

Une archive demandée avant fermeture continue à se préparer. Le titulaire peut la récupérer après reconnexion, sans rouvrir le profil. Le délai reste de 24 h à partir du moment où le ZIP est prêt. L’écran de fermeture ne permet pas de lancer un nouvel export et l’avertissement demeure si Messenger n’a pas pu être inclus.

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

Le compte commun est géré par NodeWorld VR. Ne pas assimiler la fermeture d’un accès NodeFriends à la suppression du compte commun ; les modalités de rétention restent à définir.

## Vérification

- [ ] **CA-17.2** — Étant donné un champ de compte modifiable, quand le membre enregistre une valeur acceptée puis rouvre l’écran, alors cette valeur est affichée.
- [ ] **CA-17.3** — Étant donné un champ de compte modifiable, quand le membre saisit une valeur refusée, alors l’écran décrit le problème et n’indique pas de succès.
- [ ] **CA-17.4** — Étant donné une fermeture disponible, quand le membre annule après lecture des conséquences, alors le compte reste dans l’état initial.

- [ ] **Recette de l’arbitrage** — Annuler la confirmation ne change rien ; confirmer retire les contenus de l’affichage et déclenche la fenêtre prévue.

**Preuve locale :** [E2E-15](../qualite/e2e/e2e-15.md) et `tests/e2e-db/account-closure.spec.ts`. Les champs de profil non arbitrés et le SSO réel restent hors de cette recette.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
