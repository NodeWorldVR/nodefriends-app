# SPEC-18 · Profils publics et profils d’autres membres

> Périmètre : profil personnel, mini-profil public et visibilité des détails du profil confirmés.

## Objectif

Aider un membre à reconnaître la personne dont il consulte le profil, à parcourir les données qu’elle rend visibles et à trouver les actions relationnelles disponibles. Le mini-profil est visible par un visiteur anonyme ; la vue complète dépend des droits du lecteur.

## Acteurs et préconditions

- Propriétaire du profil et membre qui le consulte depuis un post, la liste d’amis ou une autre entrée disponible.
- Visiteur non connecté autorisé à consulter le mini-profil et les posts explicitement publics.
- Les sections de contenu restent soumises aux audiences de chaque élément ; l’accès au profil n’accorde pas l’accès à tous ses posts.

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-18.1 | Confirmé | Le profil personnel validé présente une couverture, un avatar, les accès « Modifier » et « Paramètres », et les sections « Publications », « Médias », « À propos ». |
| EF-18.2 | Proposition MVP | Ouvrir le profil d’un autre membre présente son identité affichée et les seules sections accessibles au lecteur. Les commandes de modification du propriétaire n’y figurent pas. |
| EF-18.3 | Confirmé | Les actions de relation reflètent l’état réel : ajouter, demande en attente ou relation existante, selon les permissions. « Envoyer un message » n’est proposé que lorsque la règle d’accès à la messagerie l’autorise. |
| EF-18.4 | Proposition MVP | Les onglets « Publications » et « Médias » n’affichent aucun extrait, miniature ni total d’éléments inaccessibles. Un état vide reste compréhensible sans révéler de contenu masqué. |
| EF-18.5 | Confirmé | Hors connexion, le mini-profil n’affiche que le nom affiché, le pseudo et l’avatar ; la bio et les autres informations restent réservées aux membres autorisés. Les posts explicitement publics restent lisibles. Entre deux comptes connectés soumis à un blocage, profil et posts sont masqués. |

## Mini-profil public

Sans session, le mini-profil dispose d’une copie minimale autorisée : pseudo et URL publique d’avatar NodeWorld, et nom d’affichage local. Aucun jeton, e-mail, bio, ville, centre d’intérêt, couverture ou ancienneté n’est transmis. Les publications personnelles explicitement publiques peuvent être lues ; les posts de groupe ne deviennent pas publics. La fermeture NodeFriends rend le mini-profil inaccessible. Pour un lecteur connecté, le blocage est revérifié auprès de NodeWorld.

## Détails réservés aux amis

La couverture, la bio, la ville, les centres d’intérêt et « Membre depuis » sont affichés au titulaire et, par défaut, à ses amis confirmés. Le titulaire peut sélectionner **Moi uniquement** dans Confidentialité. Dans ce cas, le serveur retire les détails des réponses destinées à tout autre lecteur et refuse la couverture par lien direct, même à un ami. Les publications accessibles à cet ami et le mini-profil ne changent pas. Un membre connecté non ami conserve le mini-profil et les onglets Publications et Médias, filtrés selon les droits de lecture de chaque post. Les publications Amis exigent l’amitié ; les posts de groupe suivent les droits propres du lecteur dans le groupe. Hors connexion, la fiche reste limitée au mini-profil et aux posts personnels Publics.

## Actions et accès direct

Sur la fiche d’un autre membre, un lecteur connecté voit les actions d’amitié applicables : ajouter, demande en cours, accepter ou refuser une demande reçue. Les actions utilisent la relation et les identifiants vérifiés auprès de NodeWorld à chaque action, sans nouvelle base d’amitiés. Un raccourci Message mène à la conversation si la messagerie est accessible ; consulter le profil ne marque aucun message comme lu. Les profils fermés, absents ou masqués entre comptes bloqués ne révèlent pas leurs champs. L’URL NodeFriends repose sur l’identifiant stable et ne change pas quand le pseudo est actualisé.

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
| Profil après blocage | Profil et posts masqués entre comptes connectés concernés. |
| Hors connexion | Mini-profil : nom affiché, pseudo, avatar ; accès aux posts explicitement publics, sans bio ni données réservées. |

## Critères d’acceptation

- **CA-18.1 [EF-18.1, confirmé]** Étant donné son propre profil, quand le membre ouvre la page, alors il voit « Modifier », « Paramètres » et les trois sections validées.
- **CA-18.2 [EF-18.2, proposition MVP]** Étant donné le profil accessible d’un autre membre, quand le lecteur l’ouvre, alors il voit l’identité affichée et ne voit pas de bouton de modification du profil.
- **CA-18.3 [EF-18.3, confirmé]** Étant donné une demande d’ami déjà envoyée, quand le demandeur rouvre le profil de l’autre membre, alors l’état de demande en cours remplace le bouton d’ajout initial.
- **CA-18.4 [EF-18.4, proposition MVP]** Étant donné un média hors audience, quand le lecteur consulte « Médias », alors aucune miniature, aucun extrait et aucun compteur issu de cet élément ne s’affiche.
- **CA-18.5 [EF-18.2, proposition MVP]** Étant donné un profil devenu inaccessible, quand le lecteur ouvre son lien, alors il n’obtient aucun champ du profil et dispose d’une issue.
- **CA-18.6 [EF-18.5, confirmé]** Étant donné la page de profil d’un membre avec bio et contenus Amis et Public, quand un visiteur non connecté l’ouvre, alors seules l’identité minimale et les publications explicitement publiques peuvent lui être présentées.

## Points à valider

- Présentation et indexation externes restent séparées du périmètre d’action.
- Indexation et présentation des liens de profil ; options d’interaction hors connexion.


## Références

- Maquette approuvée du profil personnel ; la consultation d’un autre profil a été identifiée comme écran à concevoir.
- [Relations et invitations](spec-19-relations-et-invitations.md) · [Droits et audiences](spec-20-droits-et-audiences.md) · [Blocage et masquage](spec-21-blocage-et-masquage.md).
- [ADR-015 — Publication et visibilité](../adrs/adr-015-publication-et-visibilite.md)
