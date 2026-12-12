# EX-16 · Inscription et accès

[Sommaire](README.md) · [SPEC-16](../../specs/spec-16-inscription-et-acces.md) · [Cas de test](../cas-de-test/ct-16-inscription-et-acces.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-16.1 | Confirmé | « Créer un compte » et « Connexion » mènent au parcours du compte commun, géré par NodeWorld VR. Aucun mot de passe distinct n’est créé sur NodeFriends. | [CT-16.1](../cas-de-test/ct-16-inscription-et-acces.md#ct-16-1) |
| EF-16.2 | Proposition MVP | Quand l’accès réussit, le membre voit le fil ou revient à sa destination si elle reste autorisée. Sans session, une destination réservée affiche l’invitation à se connecter sans révéler son contenu. | [CT-16.2](../cas-de-test/ct-16-inscription-et-acces.md#ct-16-2), [CT-16.3](../cas-de-test/ct-16-inscription-et-acces.md#ct-16-3) |
| EF-16.3 | Proposition MVP | Un accès refusé ou interrompu laisse la personne hors session, montre un message exploitable et permet de réessayer ou de revenir à l’accueil. Le message ne confirme pas l’existence d’un compte à un tiers. | [CT-16.4](../cas-de-test/ct-16-inscription-et-acces.md#ct-16-4) |
| EF-16.4 | Confirmé | Se déconnecter dans NodeFriends ferme sa session seulement, sans déconnecter NodeWorld VR. Après actualisation, les vues réservées ne montrent aucun contenu privé ; une nouvelle connexion peut être demandée explicitement. | [CT-16.5](../cas-de-test/ct-16-inscription-et-acces.md#ct-16-5) |
| EF-16.5 | Confirmé, à vérifier en staging | Le MVP doit réutiliser une session NodeWorld VR valide sans ressaisir ses identifiants. Le raccordement OIDC au client Cognito existant choisi pour NodeFriends reste à vérifier avec de vrais comptes e-mail/mot de passe et Discord. Aucun staging n’est lancé pour l’instant. | [CT-16.6](../cas-de-test/ct-16-inscription-et-acces.md#ct-16-6) |
| EF-16.6 | Confirmé | La bêta NodeFriends nécessite une invitation NodeFriends. Un compte commun invité peut entrer même s’il est toujours en attente pour le jeu VR ; cette invitation ne débloque pas le jeu. La validation de la session commune ne remplace pas l’invitation. | [CT-16.7](../cas-de-test/ct-16-inscription-et-acces.md#ct-16-7) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-16-inscription-et-acces.md#points-à-valider).
