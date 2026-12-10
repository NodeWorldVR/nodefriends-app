# NodeFriends : état de la recette MVP

Cette fiche distingue les fonctions présentes dans la branche `implementation/nodefriends`, les preuves locales, et ce qui exige un environnement ou des appareils réels. Elle ne constitue ni une validation de production, ni un audit de conformité WCAG.

## Vérifié en local

Recette du 10 décembre 2026 ([commit testé `bd246a7`](https://github.com/NodeWorldVR/nodefriends-app/commit/bd246a7479dd43f4307316fe954e876b198c1b8f)) : **254 via Vitest**, **75 via Playwright** (33 PostgreSQL, 38 standard, 4 aperçu), build et vérification TypeScript réussis. Les sauts dépendent des configurations et ne comptent pas parmi les réussites.

| Parcours | Preuve |
| --- | --- |
| Accueil, liens du compte commun, admission et reprise du lien, premier accueil, sessions et déconnexion locale | `account-access.spec.ts`, `cognito-oidc.spec.ts`, `nodefriends-session.spec.ts`, `welcome.spec.ts`, `session-management.spec.ts` |
| Fil chronologique, Galerie, Shorts, liens publics, médias privés et publiés, réactions, commentaires, brouillons, favoris et surfaces après retrait de droits | `friends.spec.ts`, `publication-lifecycle.spec.ts`, `publication-media-limits.spec.ts`, `publication-attempt.spec.ts`, `draft-list.spec.ts`, `draft-recovery.spec.ts` |
| Amis, abonnements, recherche, groupes ouverts/privés, invitations et départ | `friends.spec.ts`, `follows.spec.ts`, `search.spec.ts`, `groups.spec.ts` |
| Messenger, alertes internes, blocage partagé, conservation d’une saisie et réconciliation sans renvoi automatique | `messages.spec.ts`, `notifications.spec.ts`, `blocks.spec.ts` |
| Signalements, pouvoirs du groupe et de la plateforme, décisions, recours et archive | `reports.spec.ts`, `moderators.spec.ts`, `moderation-review.spec.ts`, `moderation-decisions.spec.ts`, `moderation-appeals.spec.ts` |
| Profil, préférences par compte, export, fermeture et restauration | `own-profile.spec.ts`, `appearance.spec.ts`, `account-export.spec.ts`, `account-closure.spec.ts` |
| Navigation clavier, repères, récupération de rédaction, texte agrandi et alternatives des médias | `accessibility.spec.ts`, `draft-recovery.spec.ts`, `media-alternatives.spec.ts` |

La recette locale utilise PostgreSQL jetable et des services simulés lorsqu’un parcours dépend de Cognito, NodeWorld, Messenger ou du stockage objet. Le compte NodeWorld reste la source commune : ni la base ni l’API NodeWorld n’ont été modifiées.

## Démo locale des deux fronts

[T-16.04](../taches/t-16-04-lancer-la-demo-locale-nodeworld-et-nodefriends.md) vérifie le formulaire du vrai front NodeWorld, avec mot de passe fictif et retour OIDC local, reprise du lien selon les droits et reconnexion sans ressaisie. La [procédure](../demo-nodeworld.md) ne nécessite aucun accès Cognito réel. La suite du lot ([commit `96ba157`](https://github.com/NodeWorldVR/nodefriends-app/commit/96ba1579d7eba110fd6f247d951f4ae452506ccd)) comptait 264 tests Vitest et 77 scénarios Playwright réussis. Les deux scénarios de démo ont été rejoués sur la version poussée.

## Validation réelle non exécutée

- Vérifier le SSO avec les comptes NodeWorld e-mail et Discord, l’invitation à la bêta, le renouvellement des jetons et la déconnexion NodeFriends sans fermer la session NodeWorld.
- Vérifier les contrats Messenger REST/WebSocket sur une instance autorisée, la réception et les cas de blocage. L’export des messages et photos dépend du contrat de lecture seule ; en cas d’indisponibilité, seul le ZIP NodeFriends peut être proposé, avec avertissement. Aucune intégration réelle n’a été déclarée terminée.
- Valider le stockage objet choisi, les plafonds lourds audio/vidéo en bout de chaîne, puis la lecture et les sous-titres sur appareil. Les tests de format, durée, taille et droits locaux ne remplacent pas cette validation.
- Compléter la recette d’accessibilité sur appareils physiques et avec lecteurs d’écran avant toute déclaration WCAG 2.2 AA.
- Le passage sur `main`, la mise en staging et le déploiement ne font pas partie de cette recette.

## Hors lancement

Affinage IA locale et réglage associé, notifications via navigateur et e-mail, collections de favoris, indexation et aperçus externes. Le fil reste chronologique et utilisable sans modèle.

## Rejouer la recette

```sh
npm run test:unit
npm run typecheck
npm run build
npm run test:e2e:postgres -- --workers=1
npm run test:e2e
```

Utiliser un PostgreSQL **jetable** sous `NODEFRIENDS_TEST_DATABASE_URL`, avec migrations appliquées, pour la suite SSR. Les scénarios de démonstration de publication s’exécutent séparément avec un PostgreSQL local dédié `nodefriends_preview`, initialisé avec `scripts/seed-publication-preview.sql`, via `NODEFRIENDS_PREVIEW_DATABASE_URL`. Ils ne constituent pas des publications anonymes en production.
