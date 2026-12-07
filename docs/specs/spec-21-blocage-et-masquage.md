# SPEC-21 · Blocage et masquage

> Périmètre : blocage entre comptes et historique conservé en lecture seule confirmés ; masquage personnel autonome proposé après le MVP.

## Objectif

Distinguer une action de protection qui modifie les interactions entre membres d’un réglage personnel qui modifie seulement ce qu’une personne voit.

## Acteurs et préconditions

- Membre connecté qui agit sur un autre membre ou sur un contenu visible.
- Autre membre éventuellement concerné, sans capacité à annuler la décision du premier.
- Les cas de groupe partagé, d’amitié existante et d’ancienne conversation doivent être arbitrés avant de figer les écrans.

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-21.1 | Proposition MVP | Si la personne choisit « Bloquer », l’interface distingue cette action du masquage et indique avant validation les interactions affectées. Annuler ne modifie aucun état. |
| EF-21.2 | Confirmé | Le blocage termine l’amitié, interdit de nouvelles demandes et nouveaux messages dans les deux sens et masque profils et publications entre comptes connectés, même dans un groupe commun. |
| EF-21.3 | Confirmé | Lever le blocage ne recrée pas l’amitié. Retrouver la liste de ses blocages est montré dans Confidentialité ; le parcours exact reste à préciser. |
| EF-21.4 | Proposition après MVP | « Masquer » retire un contenu de la vue personnelle du membre, sans le supprimer pour l’auteur ni modifier l’audience, l’amitié ou les droits de messagerie. Un retour permet d’annuler le masquage. |
| EF-21.5 | Confirmé | L’ancien historique partagé Messenger est conservé en lecture seule ; il n’est pas supprimé. La lecture anonyme d’un post Public n’applique pas le blocage entre comptes. |

## Parcours principaux

1. **Bloquer une personne** : ouvrir l’action, lire ses effets, confirmer ou annuler (parcours proposé). Après confirmation, l’amitié prend fin, les nouveaux messages et demandes sont interdits, et profils et posts sont masqués entre comptes connectés.
2. **Débloquer** : retrouver la personne dans la liste des blocages et lever la règle. L’interface ne présente pas l’amitié comme rétablie.
3. **Masquer un contenu** : si cette action est retenue, l’enlever de la vue personnelle courante puis, si désiré, annuler. Le contenu reste accessible aux autres lecteurs lorsque son audience le permet.

## États et cas limites

| Situation | Comportement |
| --- | --- |
| Blocage confirmé | Amitié terminée, nouveaux messages et demandes interdits, profils et publications masqués, y compris dans les groupes communs. |
| Ancien échange | Historique partagé conservé en lecture seule. |
| Levée | Pas de restauration automatique de l’amitié. |
| Hors connexion, lien vers un post Public | Le lien reste lisible pour un lecteur anonyme : pas de relation entre comptes à appliquer. |
| Contenu seulement masqué | Préférence personnelle proposée après MVP, sans changement de droits des autres lecteurs. |


## Critères d’acceptation

- **CA-21.1 [EF-21.1, proposition MVP]** Étant donné un membre qui ouvre « Bloquer », quand il annule la confirmation, alors son état relationnel ne change pas.
- **CA-21.2 [EF-21.2, confirmé]** Étant donné un blocage applicable, quand une invitation d’ami directe est tentée depuis une page ancienne, alors aucune invitation n’est indiquée comme envoyée.
- **CA-21.3 [EF-21.2, confirmé]** Étant donné deux comptes avec un échange existant après blocage, quand l’un essaie d’envoyer un nouveau message direct, alors aucun message n’est transmis.
- **CA-21.4 [EF-21.3, confirmé]** Étant donné un blocage actif, quand son auteur le lève, alors l’amitié terminée n’est pas recréée.
- **CA-21.5 [EF-21.4, proposition après MVP]** Étant donné deux lecteurs autorisés d’un post, quand le premier masque le post, alors sa vue n’affiche plus l’élément et le second continue de pouvoir le lire.
- **CA-21.6 [EF-21.4, proposition après MVP]** Étant donné un contenu nouvellement masqué, quand le membre annule le masquage, alors le contenu réapparaît s’il est toujours accessible.
- **CA-21.7 [EF-21.5, confirmé]** Étant donné un message antérieur au blocage, quand chacun rouvre le fil partagé, alors il reste lisible sans possibilité d’envoi ; aucune suppression n’a lieu.
- **CA-21.8 [EF-21.2, confirmé]** Étant donné deux membres d’un groupe commun, quand un blocage existe entre eux, alors leurs profils et publications ne leur sont pas affichés l’un à l’autre lorsqu’ils sont connectés.

## Points à valider

- Sort des demandes déjà en attente, présentation des états et recours éventuels.
- Recette en staging du blocage entre NodeFriends et Messenger : le résultat produit est confirmé, la propagation réelle n’a pas encore été démontrée.
- Masquage volontaire d’un post ou d’un membre à cadrer séparément.


## Références

- Maquettes approuvées : Confidentialité, Amis et Messagerie, comme surfaces voisines ; aucune règle de blocage détaillée confirmée.
- [Relations et invitations](spec-19-relations-et-invitations.md) · [Droits et audiences](spec-20-droits-et-audiences.md) · [Profils publics](spec-18-profils-publics.md).
- [ADR-017 — Messagerie partagée et blocage](../adrs/adr-017-messagerie-partagee-et-blocage.md)
