# T-11.02 — Intégrer les points d’entrée de sécurité autorisés

- **Fonctionnalité :** [F-11 · Paramètres : Compte](../fonctionnalites/f-11-parametres-compte.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé ; sous-options à arbitrer
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-11 · Paramètres : Compte](../specs/spec-11-parametres-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer les points d’entrée de sécurité autorisés.

## Périmètre et travail

- **EF-11.1** — La maquette montre l’adresse e-mail, le nom d’utilisateur, le mot de passe, l’authentification à deux facteurs et les sessions actives.

## Dépendances et décisions

- [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-11.1** — Le mot de passe n’est pas affiché en clair.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
