# ADR-010 · Compte NodeWorld VR et connexion unique

- **Statut :** Validé pour le MVP ; fonctionnement à vérifier en staging
- **Date :** 2026-12-07

## Contexte

NodeFriends et NodeWorld VR doivent partager un compte. NodeWorld VR possède déjà les parcours de connexion e-mail/mot de passe et Discord. Dans le code existant, le premier appelle Amplify directement ; l’accès via Discord passe par une redirection. AWS distingue la session d’un client du cookie SSO créé par la connexion hébergée. Un compte partagé ne garantit donc pas à lui seul une connexion sans ressaisie.

## Décision

NodeWorld VR gère l’inscription, l’authentification et la récupération du compte commun. NodeFriends n’ajoute pas de mot de passe propre. Le MVP prévoit le SSO avec OpenID Connect sur l’instance Cognito existante en réutilisant le client existant choisi pour NodeFriends. La recette locale utilise un fournisseur simulé. La vérification réelle reste nécessaire avant toute ouverture ; le staging est reporté.

**Raccordement OIDC validé :** utiliser `openid-client` côté serveur, avec le flux code d’autorisation + PKCE S256. Réutiliser le client Cognito de staging choisi pour NodeFriends et son URL de retour déjà autorisée, fournie par configuration. La vérification d’identité ne crée pas à elle seule une session NodeFriends, ni une admission en bêta.

**Session validée :** stocker les sessions dans le PostgreSQL propre à NodeFriends. Un cookie hôte uniquement, Secure et HttpOnly ne transporte qu’un identifiant aléatoire. La base conserve son empreinte et une référence au compte NodeWorld, jamais un second compte. L’implémentation doit distinguer identité vérifiée et admission à la bêta.

**Renouvellement validé :** suivre le comportement NodeWorld : renouveler le jeton d’identité quand il expire tant que Cognito accepte le jeton de renouvellement. Ne pas appliquer de durée fixe de 8 ou 24 heures par défaut ; l’expiration maximale du jeton de renouvellement dépend du client Cognito. Un refus définitif du renouvellement demande une nouvelle connexion.

**Retour après connexion validé :** revenir à la destination interne demandée si le membre est autorisé à y accéder ; à défaut, ouvrir le Fil d’actualité. Ne pas rediriger vers un domaine externe transmis dans la demande. Les droits restent à vérifier à l’ouverture de la page.

La déconnexion demandée **dans NodeFriends** ferme seulement la session NodeFriends ; elle laisse ouverte la session NodeWorld VR. Une nouvelle connexion peut réutiliser le SSO ; le parcours de recette vérifie qu’un simple rafraîchissement après déconnexion ne reconnecte pas l’utilisateur.

## Diagramme

```mermaid
flowchart LR
  A["Membre"] --> B["NodeFriends"]
  B --> C["openid-client · code et PKCE"]
  C --> D["Cognito existant de NodeWorld VR"]
  D --> E["Identité vérifiée"]
  E --> H["Session locale après contrôle d’accès"]
  H --> P["PostgreSQL NodeFriends"]
  H --> F["Déconnexion de NodeFriends"]
  F --> G["Session NodeWorld VR conservée"]
```

## Alternatives étudiées

Des comptes distincts, un service d’identité séparé, le partage du compte sans SSO et une déconnexion commune ont été examinés puis non retenus pour ce périmètre.

## Conséquences et validation

En staging, utiliser des comptes de test distincts : e-mail/mot de passe, puis compte Discord sans mot de passe NodeWorld. Dans le même navigateur, ouvrir NodeWorld VR, s’y connecter, puis ouvrir NodeFriends. Vérifier l’absence de ressaisie, l’absence d’écran de création de compte en double et l’accès selon les droits. Tester ensuite la déconnexion locale et une reconnexion volontaire. Si le parcours actuel ne crée pas de session SSO réutilisable, consigner le résultat et préciser l’adaptation à valider côté NodeWorld ; ne pas activer un changement en production sur la seule foi de cet ADR.

## Points ouverts

Méthode d’authentification et retour du client existant en staging, validité maximale et rotation du jeton de renouvellement sur le client de staging, validation opérationnelle du chiffrement des jetons et effets d’une déconnexion depuis NodeWorld VR restent à préciser. Les décisions ultérieures sur les conversations partagées, la fermeture NodeFriends et les comptes invités en liste d’attente sont consignées dans [ADR-017](adr-017-messagerie-partagee-et-blocage.md) et [ADR-019](adr-019-fermeture-et-beta.md). Aucun partage supplémentaire des amis ou profils n’en découle.

## Références

- [openid-client](https://github.com/panva/openid-client#readme)
- [Inscription et accès](../specs/spec-16-inscription-et-acces.md)
- [Recette transversale](../produit/recette-transversale.md)
- [Sessions Amplify](https://docs.amplify.aws/javascript/frontend/auth/manage-user-sessions/)
- [Jetons de renouvellement Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-refresh-token.html)
