# SPEC-16 · Inscription et accès

> Périmètre : compte commun, SSO, déconnexion locale et bêta sur invitation confirmés ; recette SSO en staging à exécuter.

## Objectif

Permettre de rejoindre NodeFriends avec le compte commun géré par NodeWorld VR, sans ressaisie des identifiants si une session NodeWorld VR valide est déjà ouverte.

## Acteurs et préconditions

- Visiteur sans session, arrivant sur l’accueil public ou un lien qui nécessite une session.
- Membre disposant d’un compte NodeWorld VR et, pendant la bêta, d’une invitation NodeFriends ; l’admission au jeu VR n’est pas un prérequis.
- Les écrans « Créer un compte » et « Connexion » du site NodeWorld VR servent de référence ; aucun nouveau visuel n’est demandé pour ces deux pages.

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-16.1 | Confirmé | « Créer un compte » et « Connexion » mènent au parcours du compte commun, géré par NodeWorld VR. Aucun mot de passe distinct n’est créé sur NodeFriends. |
| EF-16.2 | Proposition MVP | Quand l’accès réussit, le membre voit le fil ou revient à sa destination si elle reste autorisée. Sans session, une destination réservée affiche l’invitation à se connecter sans révéler son contenu. |
| EF-16.3 | Proposition MVP | Un accès refusé ou interrompu laisse la personne hors session, montre un message exploitable et permet de réessayer ou de revenir à l’accueil. Le message ne confirme pas l’existence d’un compte à un tiers. |
| EF-16.4 | Confirmé | Se déconnecter dans NodeFriends ferme sa session seulement, sans déconnecter NodeWorld VR. Après actualisation, les vues réservées ne montrent aucun contenu privé ; une nouvelle connexion peut être demandée explicitement. |
| EF-16.5 | Confirmé ; à recetter | Le MVP doit réutiliser une session NodeWorld VR valide sans ressaisir ses identifiants. Le raccordement OIDC au client Cognito existant choisi pour NodeFriends reste à vérifier avec de vrais comptes e-mail/mot de passe et Discord. Aucun staging n’est lancé pour l’instant. |
| EF-16.6 | Confirmé | La bêta NodeFriends nécessite une invitation NodeFriends. Un compte commun invité peut entrer même s’il est toujours en attente pour le jeu VR ; cette invitation ne débloque pas le jeu. La validation de la session commune ne remplace pas l’invitation. |

## Parcours principaux

1. **Créer un compte** : le visiteur ouvre le parcours géré par NodeWorld VR. NodeFriends ne demande pas de créer un second compte.
2. **Reprendre un lien** : à la première connexion membre, l’écran de bienvenue garde le bouton vers le fil et propose aussi de reprendre le lien s’il est autorisé. Ensuite, le visiteur retrouve directement sa destination autorisée ; sinon, il rejoint le fil sans voir les données de la destination.
3. **Se déconnecter** : le membre quitte sa session et revient dans un état public identifiable. Le retour sur une vue réservée ne rétablit pas automatiquement la session ; une reconnexion volontaire peut réutiliser la session NodeWorld VR.

## États et cas limites

| Situation | Résultat attendu si proposition retenue |
| --- | --- |
| Lien réservé sans session | Présenter Connexion ; ne pas afficher d’aperçu privé. |
| Lien retiré, périmé ou non autorisé après connexion | Ne pas révéler la ressource ; offrir un retour au fil. |
| Demande en cours puis interruption | Ne pas afficher un succès ambigu ; offrir une nouvelle tentative. |
| Session expirée au cours d’une action | Signaler la fin de session et éviter de présenter l’action comme effectuée ; le devenir des saisies dépend du parcours concerné. |

## Critères d’acceptation

- **CA-16.1 [EF-16.1, confirmé]** Étant donné l’accueil validé, quand le visiteur choisit « Créer un compte » ou « Connexion », alors il rejoint le parcours du compte commun ; NodeFriends ne lui demande pas de créer un mot de passe séparé.
- **CA-16.2 [EF-16.2, proposition MVP]** Étant donné un lien réservé ouvert sans session, quand la personne ouvre le lien, alors elle est invitée à se connecter et ne voit ni le texte ni le média réservé.
- **CA-16.3 [EF-16.2, proposition MVP]** Étant donné une connexion réussie après ouverture d’un lien, quand la destination est autorisée, alors la personne la retrouve ; si elle ne l’est plus, une issue vers le fil est proposée.
- **CA-16.4 [EF-16.3, proposition MVP]** Étant donné deux échecs d’accès de même catégorie pour un compte inconnu et un compte connu, quand le résultat est affiché, alors le message ne permet pas de les distinguer et propose de réessayer.
- **CA-16.5 [EF-16.4, confirmé]** Étant donné les deux services ouverts, quand le membre se déconnecte dans NodeFriends puis actualise une page réservée, alors la session NodeWorld VR reste ouverte et aucun contenu privé NodeFriends ne s’affiche sans nouvelle connexion.

- **CA-16.6 [EF-16.5, à vérifier en staging]** En staging, étant donné un utilisateur déjà connecté à NodeWorld VR, quand il ouvre NodeFriends dans le même navigateur, alors il n’a pas à ressaisir ses identifiants. Exécuter séparément avec un compte e-mail/mot de passe et un compte Discord sans mot de passe NodeWorld.
- **CA-16.7 [EF-16.6, confirmé]** Étant donné deux comptes NodeWorld VR en attente du jeu, dont un seul a reçu une invitation NodeFriends, quand chacun tente d’entrer en bêta, alors seul l’invité peut accéder à NodeFriends ; les deux restent en attente du jeu VR.

## Points à valider

- La décision d’identité est validée. Vérifier en staging la réutilisation effective des connexions e-mail/mot de passe et Discord.
- Quelles informations sont requises, lesquelles forment l’identifiant public et quelle vérification est attendue ?
- Que se passe-t-il pour les comptes en liste d’attente, après expiration ou après une déconnexion déclenchée depuis NodeWorld VR ?

## Références

- Accueil public NodeFriends PC et mobile approuvé.
- Confirmation du 7 décembre 2026 : « Créer un compte » et « Connexion » existent déjà sur le site NodeWorld VR.
- [Cycle de vie du compte](spec-17-cycle-de-vie-compte.md) · [Droits et audiences](spec-20-droits-et-audiences.md).

- [ADR-010 · Identité et SSO](../adrs/adr-010-identite-et-sso.md)
- [ADR-019 — Fermeture et bêta](../adrs/adr-019-fermeture-et-beta.md)
