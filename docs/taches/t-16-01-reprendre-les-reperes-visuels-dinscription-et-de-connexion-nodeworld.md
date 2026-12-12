# T-16.01 — Reprendre les repères visuels d’inscription et de connexion NodeWorld

- **Fonctionnalité :** [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta ; identité validée, SSO à recetter
- **État :** Réalisé et vérifié localement (PC et mobile émulé)
- **Références :** [SPEC-16 · Inscription et accès](../specs/spec-16-inscription-et-acces.md) · [Sommaire des tâches](README.md)

## Objectif

Reprendre les repères visuels d’inscription et de connexion NodeWorld.

## Périmètre et travail

- **EF-16.1** — **Confirmé.** « Créer un compte » et « Connexion » mènent au parcours du compte commun, géré par NodeWorld VR. Aucun mot de passe distinct n’est créé sur NodeFriends.

## Dépendances et décisions

- Aucun.

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-16.1** — Étant donné l’accueil validé, quand le visiteur choisit « Créer un compte » ou « Connexion », alors il rejoint le parcours du compte commun ; NodeFriends ne lui demande pas de créer un mot de passe séparé.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.

## Résultat de vérification

- Accueil SSR : les actions « Créer un compte » et « Connexion » pointent vers les parcours documentés de NodeWorld VR. Aucun formulaire de mot de passe NodeFriends.
- Vitest : destinations publiques. Playwright (PC et mobile émulé) : HTML SSR, liens et navigation réellement déclenchée ; destination externe simulée, aucune création de compte.
- Le raccordement au client Cognito et la validation SSO avec de vrais comptes de staging restent dans T-16.02 et T-16.03.
