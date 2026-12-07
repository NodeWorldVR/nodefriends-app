# SPEC-18 · Profils publics et profils d’autres membres

> Périmètre : profil personnel **confirmé** ; consultation d’un autre profil **proposée pour le MVP** ; accès hors connexion non décidé.

## Objectif

Aider un membre à reconnaître la personne dont il consulte le profil, à parcourir les données qu’elle rend visibles et à trouver les actions relationnelles disponibles. « Public » désigne ici la partie visible par un autre lecteur autorisé, pas nécessairement par un visiteur anonyme.

## Acteurs et préconditions

- Propriétaire du profil et membre qui le consulte depuis un post, la liste d’amis ou une autre entrée disponible.
- Visiteur non connecté uniquement si l’exposition publique hors session est approuvée.
- Les sections de contenu restent soumises aux audiences de chaque élément ; l’accès au profil n’accorde pas l’accès à tous ses posts.

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-18.1 | Confirmé | Le profil personnel validé présente une couverture, un avatar, les accès « Modifier » et « Paramètres », et les sections « Publications », « Médias », « À propos ». |
| EF-18.2 | Proposition MVP | Ouvrir le profil d’un autre membre présente son identité affichée et les seules sections accessibles au lecteur. Les commandes de modification du propriétaire n’y figurent pas. |
| EF-18.3 | Proposition MVP | Les actions de relation reflètent l’état réel : ajouter, demande en attente ou relation existante, selon les permissions. « Envoyer un message » n’est proposé que lorsque la règle d’accès à la messagerie l’autorise. |
| EF-18.4 | Proposition MVP | Les onglets « Publications » et « Médias » n’affichent aucun extrait, miniature ni total d’éléments inaccessibles. Un état vide reste compréhensible sans révéler de contenu masqué. |
| EF-18.5 | Bloqué par arbitrage | La consultation hors session, la liste des champs visibles par défaut et la visibilité quand une personne est bloquée doivent être approuvées. |

## Parcours principaux

1. **Depuis une publication** : le membre sélectionne le nom ou l’avatar de l’auteur et ouvre le profil ; l’indication de relation correspond à la situation observée.
2. **Parcourir les sections** : le membre change de section. Les éléments privés ne deviennent pas visibles parce qu’ils sont consultés depuis le profil plutôt que le fil.
3. **Agir sur la relation** : si la relation et les permissions le permettent, le membre demande à ajouter la personne ou ouvre une conversation. Il reçoit un retour si le profil ou son état a changé entre-temps.

## États et cas limites

| Situation | Comportement proposé ou à arbitrer |
| --- | --- |
| Profil personnel | Édition et paramètres visibles conformément à la maquette. |
| Autre profil accessible | Commandes de relation selon l’état ; aucune commande de propriétaire. |
| Profil accessible sans publication visible | État vide neutre ; ne pas indiquer combien de contenus ont été écartés. |
| Profil inexistant ou non accessible | Sortie claire sans exposer des champs ni confirmer l’existence d’un profil non accessible. |
| Profil après blocage | À arbitrer en cohérence avec la règle de blocage. |

## Critères d’acceptation

- **CA-18.1 [EF-18.1, confirmé]** Étant donné son propre profil, quand le membre ouvre la page, alors il voit « Modifier », « Paramètres » et les trois sections validées.
- **CA-18.2 [EF-18.2, proposition MVP]** Étant donné le profil accessible d’un autre membre, quand le lecteur l’ouvre, alors il voit l’identité affichée et ne voit pas de bouton de modification du profil.
- **CA-18.3 [EF-18.3, proposition MVP]** Étant donné une demande d’ami déjà envoyée, quand le demandeur rouvre le profil de l’autre membre, alors l’état de demande en cours remplace le bouton d’ajout initial.
- **CA-18.4 [EF-18.4, proposition MVP]** Étant donné un média hors audience, quand le lecteur consulte « Médias », alors aucune miniature, aucun extrait et aucun compteur issu de cet élément ne s’affiche.
- **CA-18.5 [EF-18.2, proposition MVP]** Étant donné un profil devenu inaccessible, quand le lecteur ouvre son lien, alors il n’obtient aucun champ du profil et dispose d’une issue.

## Points à valider

- Quelles informations autoriser hors session et lesquelles sont accessibles aux membres, amis ou seulement au propriétaire ?
- La messagerie est-elle ouverte à tous les membres, réservée aux amis ou soumise à une invitation ?
- Quels libellés, identifiants visibles et actions garder pour la future maquette d’un autre profil ?

## Références

- Maquette approuvée du profil personnel ; la consultation d’un autre profil a été identifiée comme écran à concevoir.
- [Relations et invitations](spec-19-relations-et-invitations.md) · [Droits et audiences](spec-20-droits-et-audiences.md) · [Blocage et masquage](spec-21-blocage-et-masquage.md).
