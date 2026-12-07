# SPEC-21 · Blocage et masquage

> Périmètre : comportements détaillés **proposés** ; les maquettes validées ne fixent pas la politique de blocage ou de masquage.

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
| EF-21.2 | Proposition MVP | Après confirmation du blocage, les nouvelles sollicitations directes entre les membres (invitation d’ami ou nouveau message direct) ne sont pas possibles. Une action devenue interdite depuis une vue ancienne ne reçoit pas de confirmation de succès. |
| EF-21.3 | Proposition MVP | La personne peut retrouver sa liste de blocages, puis lever un blocage. La levée n’envoie ni demande d’ami ni message et ne recrée pas automatiquement une relation. |
| EF-21.4 | Proposition après MVP | « Masquer » retire un contenu de la vue personnelle du membre, sans le supprimer pour l’auteur ni modifier l’audience, l’amitié ou les droits de messagerie. Un retour permet d’annuler le masquage. |
| EF-21.5 | Bloqué par arbitrage | Décider de la portée exacte du blocage sur les profils, recherches, groupes partagés, archives de messages et demandes en cours. Distinguer une action personnelle d’un signalement relevant de la modération. |

## Parcours principaux

1. **Bloquer une personne** : ouvrir une action contextuelle, lire ses effets, confirmer ou annuler. Après succès, les nouvelles sollicitations entre ces membres, dans le périmètre approuvé sont indisponibles.
2. **Débloquer** : retrouver la personne dans la liste des blocages et lever la règle. L’interface montre la suppression du blocage sans annoncer une amitié rétablie.
3. **Masquer un contenu** : si cette action est retenue, l’enlever de la vue personnelle courante puis, si désiré, annuler. Le contenu reste accessible aux autres lecteurs lorsque son audience le permet.

## États et cas limites

| Situation | Comportement proposé ou à arbitrer |
| --- | --- |
| Blocage confirmé | Les nouvelles invitations et nouveaux messages directs sont refusés dans le périmètre proposé. |
| Confirmation annulée | Ne modifier ni relation ni visibilité. |
| Blocages mutuels, l’un retiré | L’autre décision reste active et ne peut pas être retirée par la personne concernée. |
| Ancienne conversation ou groupe commun | Visibilité, recherche et réponse à arbitrer. |
| Contenu seulement masqué | La préférence affecte la vue de son auteur, pas les autres lecteurs ni le contenu source. |

## Critères d’acceptation

- **CA-21.1 [EF-21.1, proposition MVP]** Étant donné un membre qui ouvre « Bloquer », quand il annule la confirmation, alors son état relationnel ne change pas.
- **CA-21.2 [EF-21.2, proposition MVP]** Étant donné qu’un blocage applicable est confirmé, quand une invitation d’ami directe est tentée depuis une page ancienne, alors aucune invitation n’est indiquée comme envoyée.
- **CA-21.3 [EF-21.2, proposition MVP]** Étant donné deux membres soumis à la règle de blocage, quand l’un essaie d’envoyer un nouveau message direct, alors aucun message n’apparaît comme transmis au destinataire.
- **CA-21.4 [EF-21.3, proposition MVP]** Étant donné un blocage actif, quand son auteur le lève, alors l’entrée disparaît de sa liste sans qu’une nouvelle demande ou relation soit créée automatiquement.
- **CA-21.5 [EF-21.4, proposition après MVP]** Étant donné deux lecteurs autorisés d’un post, quand le premier masque le post, alors sa vue n’affiche plus l’élément et le second continue de pouvoir le lire.
- **CA-21.6 [EF-21.4, proposition après MVP]** Étant donné un contenu nouvellement masqué, quand le membre annule le masquage, alors le contenu réapparaît s’il est toujours accessible.

## Points à valider

- Le blocage met-il fin à une amitié existante et aux demandes en attente ? Les conversations historiques restent-elles lisibles, et par qui ?
- Quel comportement dans un groupe commun et sur un lien direct vers un profil ou un post ? Quels messages et indications montrer à chacun ?
- Faut-il inclure au MVP le masquage d’un post, le masquage des publications d’un membre ou aucun des deux ?

## Références

- Maquettes approuvées : Confidentialité, Amis et Messagerie, comme surfaces voisines ; aucune règle de blocage détaillée confirmée.
- [Relations et invitations](spec-19-relations-et-invitations.md) · [Droits et audiences](spec-20-droits-et-audiences.md) · [Profils publics](spec-18-profils-publics.md).
