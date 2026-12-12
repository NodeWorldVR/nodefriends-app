# T-11.02 — Intégrer les points d’entrée de sécurité autorisés

- **Fonctionnalité :** [F-11 · Paramètres : Compte](../fonctionnalites/f-11-parametres-compte.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP pour les sessions NodeFriends
- **État :** Sessions NodeFriends raccordées et vérifiées en local
- **Références :** [SPEC-11 · Paramètres : Compte](../specs/spec-11-parametres-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer les points d’entrée de sécurité autorisés.

## Périmètre et travail

- **EF-11.1** — La maquette montre l’adresse e-mail, le nom d’utilisateur, le mot de passe, l’authentification à deux facteurs et les sessions actives.

- **EF-11.4** — **Confirmé.** Le titulaire peut voir et fermer ses autres sessions NodeFriends depuis le compte. La session actuelle est protégée. Ne pas dupliquer le mot de passe, la double authentification ni la gestion des sessions NodeWorld VR.

## Dépendances et décisions

- [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-11.1** — Aucun mot de passe, jeton ou identifiant de cookie n’est affiché.
- [x] **CA-11.3** — Deux navigateurs du même compte, un autre compte, refus hors origine, refus de fermeture de la session en cours et fermeture de la session distante. [Recette locale](../../tests/e2e-db/session-management.spec.ts).

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
