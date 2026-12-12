# SPEC-20 · Droits et audiences des contenus

> Périmètre : Amis par défaut, lecture du Public hors compte et blocage côté comptes connectés confirmés ; indexation et interactions invité distinctes.

## Objectif

Rendre prévisible qui peut voir une publication et ses médias, indépendamment du chemin d’accès, et éviter qu’une indication de partage soit interprétée comme un changement d’audience.

## Acteurs et préconditions

- Auteur qui compose puis publie ; lecteur pouvant être ami, non-ami, hors session ou membre d’un groupe.
- Une publication peut être présentée dans Classique, Galerie, Shorts, un profil ou sa page de détail, si son format et ses droits le permettent.
- Cet écran ne décide ni de la politique des groupes privés ni de l’accès anonyme.

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-20.1 | Confirmé | Pour un nouveau post personnel, le sélecteur présélectionne « Amis » en l’absence de préférence. Le membre peut enregistrer « Amis » ou « Public » comme valeur par défaut et choisir une autre audience au moment de publier. Le détail indique l’audience réellement choisie. |
| EF-20.2 | Confirmé | Une publication « Amis » est accessible à son auteur et aux amis autorisés, pas à une demande en attente. Un post explicitement « Public » est lisible sans compte par lien direct ; le lien ne change pas les droits du post. |
| EF-20.3 | Proposition MVP | Les médias joints, légendes, commentaires et réactions d’une publication non accessible ne sont pas présentés au lecteur concerné, y compris via un aperçu de lien. |
| EF-20.4 | Proposition MVP | Après retrait de l’amitié ou restriction d’audience, une nouvelle consultation applique le droit courant et ne confirme pas le succès d’une interaction devenue interdite. |
| EF-20.5 | Confirmé | Entre deux comptes connectés soumis à un blocage, profils et posts sont masqués, y compris dans un groupe commun et pour un post Public. Hors connexion, la lecture d’un post Public ne peut pas appliquer une relation entre comptes. |

| EF-20.6 | Confirmé | Dans un groupe, le post reprend la visibilité du groupe et n’a pas de sélecteur Amis/Public. Seuls les adhérents peuvent publier et recevoir les contributions du groupe dans leur fil. Un membre NodeFriends connecté non adhérent peut lire le contenu d’un groupe ouvert via sa fiche ou un lien direct. Pour un groupe privé, l’adhésion actuelle est obligatoire, y compris pour un ancien auteur. Aucun visiteur sans compte ne lit une publication de groupe ; le blocage reste prioritaire. Les médias appliquent la même règle à chaque lecture. |

## Parcours principaux

1. **Choisir** : l’auteur ouvre le sélecteur, choisit une audience disponible et la retrouve clairement avant publication.
2. **Consulter** : le lecteur ouvre un post depuis le fil, un média ou un lien. S’il est autorisé, l’accès ne change pas selon le chemin ; sinon il voit un état inaccessible sans aperçu réservé.
3. **Perdre un droit** : une amitié est retirée ou une audience est réduite. Lors d’une nouvelle consultation, l’ancienne relation ne donne plus accès ; une action lancée depuis une vue ancienne est refusée si son droit a disparu.

## États et cas limites

| Lecteur | Post Amis | Post explicitement Public |
| --- | --- | --- |
| Auteur ou ami autorisé connecté | Oui. | Oui. |
| Demande en attente ou non-ami connecté sans autre restriction | Non. | Oui. |
| Visiteur sans compte | Non, même par lien. | Oui, par lien direct. |
| Compte connecté concerné par un blocage avec l’auteur | Non. | Non, même par lien ou groupe commun. |
| En dehors d’un groupe privé | Les posts du groupe ne sont pas visibles. | Aucun accès aux posts du groupe privé déduit de l’audience générale. |


Voir la [matrice de lecture personnelle et de groupe](../taches/t-20-01-definir-la-matrice-auteur-ami-autre-membre-invite-et-groupe.md).

## Critères d’acceptation

- **CA-20.1 [EF-20.1, confirmé]** Étant donné une nouvelle publication personnelle sans préférence d’audience, quand l’auteur ouvre le compositeur, alors « Amis » est présélectionné ; s’il choisit « Public » avant publication, le détail indique « Public ». Une préférence enregistrée change seulement la présélection des nouveaux posts personnels.
- **CA-20.2 [EF-20.2, confirmé]** Étant donné un post « Amis » et un ami admissible, quand cet ami ouvre le même post depuis la Galerie puis depuis son lien, alors le post est accessible dans les deux cas.
- **CA-20.3 [EF-20.2, confirmé]** Étant donné une demande d’ami en attente, quand le destinataire ouvre un lien vers un post « Amis » de l’autre membre, alors la demande ne lui donne pas accès.
- **CA-20.4 [EF-20.3, proposition MVP]** Étant donné un post « Amis » et un lecteur non autorisé, quand ce lecteur ouvre le post ou un lien de média joint, alors ni le média ni l’aperçu du post ne lui sont présentés.
- **CA-20.5 [EF-20.4, proposition MVP]** Étant donné un ancien ami qui a conservé le lien, quand il rouvre le post après retrait de la relation, alors la vue ne contient ni légende ni commentaires du post.
- **CA-20.6 [EF-20.4, proposition MVP]** Étant donné une vue précédemment ouverte par un ami, quand son droit disparaît et qu’il tente de réagir, alors l’action ne s’affiche pas comme réussie.
- **CA-20.7 [EF-20.2, confirmé]** Étant donné un post explicitement Public et un post Amis du même auteur, quand un visiteur anonyme ouvre leurs liens respectifs, alors il peut lire le Public mais ne voit pas le contenu du post Amis.
- **CA-20.8 [EF-20.5, confirmé]** Étant donné un post Public et deux comptes qui se bloquent ou dont l’un a bloqué l’autre, quand le compte concerné ouvre le lien connecté, alors le post est masqué ; un lecteur anonyme sans session peut néanmoins lire ce post Public.

## Points à valider

- Indexation, aperçus externes et actions d’un visiteur ; l’accord couvre la lecture, non leur activation.
- Audiences supplémentaires, au-delà d’Amis et Public. L’édition d’un post personnel peut déjà changer son audience ; elle ne modifie pas le plafond de lecture des commentaires existants (ADR-015).


## Références

- Quatre maquettes de publication validées le 7 décembre 2026 ; carrousel Lisbonne et audience « Amis ».
- [Relations et invitations](spec-19-relations-et-invitations.md) · [Profils publics](spec-18-profils-publics.md) · [Blocage et masquage](spec-21-blocage-et-masquage.md).
- [ADR-015 — Publication et visibilité](../adrs/adr-015-publication-et-visibilite.md)
