# SPEC-16 · Inscription et accès

> Périmètre : référence visuelle **confirmée** ; parcours minimum **proposé pour le MVP** ; identité **bloquée par arbitrage**.

## Objectif

Permettre à une personne de passer de l’accueil public à une session NodeFriends, sans confondre reprise des écrans NodeWorld VR et réutilisation de ses comptes.

## Acteurs et préconditions

- Visiteur sans session, arrivant sur l’accueil public ou un lien qui nécessite une session.
- Membre disposant d’un compte autorisé. Le mode permettant de vérifier cette identité n’est pas arrêté.
- Les écrans « Créer un compte » et « Connexion » du site NodeWorld VR servent de référence ; aucun nouveau visuel n’est demandé pour ces deux pages.

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-16.1 | Confirmé | « Créer un compte » depuis l’accueil et la connexion suivent les écrans de référence NodeWorld VR. Cette reprise visuelle n’implique ni SSO ni compte commun. |
| EF-16.2 | Proposition MVP | Quand l’accès réussit, le membre voit le fil ou revient à sa destination si elle reste autorisée. Sans session, une destination réservée affiche l’invitation à se connecter sans révéler son contenu. |
| EF-16.3 | Proposition MVP | Un accès refusé ou interrompu laisse la personne hors session, montre un message exploitable et permet de réessayer ou de revenir à l’accueil. Le message ne confirme pas l’existence d’un compte à un tiers. |
| EF-16.4 | Proposition MVP | La déconnexion termine l’accès aux vues réservées. Après actualisation ou retour arrière, le contenu privé n’est plus affiché à une personne sans session. |
| EF-16.5 | Bloqué par arbitrage | Les modes d’inscription, de vérification, de récupération et leur relation éventuelle avec NodeWorld VR ne sont pas définis. Ne pas traiter une inscription ou connexion NodeWorld VR comme une preuve d’accès NodeFriends. |

## Parcours principaux

1. **Créer un compte** : le visiteur ouvre le parcours de référence ; les informations effectivement demandées et la vérification restent à approuver. Après succès, NodeFriends indique clairement la destination ; l’ouverture automatique d’une session reste à trancher.
2. **Reprendre un lien** : le visiteur ouvre une destination réservée, se connecte et la retrouve si elle lui est accessible. Sinon, proposer un retour au fil sans afficher de données de la destination.
3. **Se déconnecter** : le membre quitte sa session et revient dans un état public identifiable. Un accès réservé ultérieur exige une nouvelle connexion.

## États et cas limites

| Situation | Résultat attendu si proposition retenue |
| --- | --- |
| Lien réservé sans session | Présenter Connexion ; ne pas afficher d’aperçu privé. |
| Lien retiré, périmé ou non autorisé après connexion | Ne pas révéler la ressource ; offrir un retour au fil. |
| Demande en cours puis interruption | Ne pas afficher un succès ambigu ; offrir une nouvelle tentative. |
| Session expirée au cours d’une action | Signaler la fin de session et éviter de présenter l’action comme effectuée ; le devenir des saisies dépend du parcours concerné. |

## Critères d’acceptation

- **CA-16.1 [EF-16.1, confirmé]** Étant donné l’accueil validé, quand le visiteur choisit « Créer un compte » ou « Connexion », alors le parcours attendu reprend les écrans NodeWorld VR de référence sans annoncer un compte commun non validé.
- **CA-16.2 [EF-16.2, proposition MVP]** Étant donné un lien réservé ouvert sans session, quand la personne ouvre le lien, alors elle est invitée à se connecter et ne voit ni le texte ni le média réservé.
- **CA-16.3 [EF-16.2, proposition MVP]** Étant donné une connexion réussie après ouverture d’un lien, quand la destination est autorisée, alors la personne la retrouve ; si elle ne l’est plus, une issue vers le fil est proposée.
- **CA-16.4 [EF-16.3, proposition MVP]** Étant donné deux échecs d’accès de même catégorie pour un compte inconnu et un compte connu, quand le résultat est affiché, alors le message ne permet pas de les distinguer et propose de réessayer.
- **CA-16.5 [EF-16.4, proposition MVP]** Étant donné un membre sur une page réservée, quand il se déconnecte puis actualise cette page, alors aucun contenu réservé ne s’affiche.

## Points à valider

- Compte NodeFriends distinct ou identité partagée avec NodeWorld VR ? Quels parcours existent réellement et doivent être repris, en plus de leur présentation ?
- Quelles informations sont requises, lesquelles forment l’identifiant public et quelle vérification est attendue ?
- Le compte ouvre-t-il une session immédiatement ? Quel parcours de récupération et d’expiration ?

## Références

- Accueil public NodeFriends PC et mobile approuvé.
- Confirmation du 7 décembre 2026 : « Créer un compte » et « Connexion » existent déjà sur le site NodeWorld VR.
- [Cycle de vie du compte](spec-17-cycle-de-vie-compte.md) · [Droits et audiences](spec-20-droits-et-audiences.md).
