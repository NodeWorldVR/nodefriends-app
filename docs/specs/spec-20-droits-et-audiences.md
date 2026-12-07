# SPEC-20 · Droits et audiences des contenus

> Périmètre : sélecteur d’audience et exemple « Amis » **confirmés** ; règles de consultation **proposées pour le MVP** ; catalogue complet des audiences non validé.

## Objectif

Rendre prévisible qui peut voir une publication et ses médias, indépendamment du chemin d’accès, et éviter qu’une indication de partage soit interprétée comme un changement d’audience.

## Acteurs et préconditions

- Auteur qui compose puis publie ; lecteur pouvant être ami, non-ami, hors session ou membre d’un groupe.
- Une publication peut être présentée dans Classique, Galerie, Shorts, un profil ou sa page de détail, si son format et ses droits le permettent.
- Cet écran ne décide ni de la politique des groupes privés ni de l’accès anonyme.

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-20.1 | Confirmé | La création présente un sélecteur d’audience ; l’exemple Lisbonne est réglé sur « Amis » et le détail du même post indique « Amis ». Cet exemple ne fixe pas une valeur par défaut. |
| EF-20.2 | Proposition MVP | Une publication « Amis » est accessible à son auteur et aux amis autorisés. Une demande non acceptée ne suffit pas. Ni l’écran de détail, ni une URL partagée, ni la Galerie ne contournent l’audience. |
| EF-20.3 | Proposition MVP | Les médias joints, légendes, commentaires et réactions d’une publication non accessible ne sont pas présentés au lecteur concerné, y compris via un aperçu de lien. |
| EF-20.4 | Proposition MVP | Après retrait de l’amitié ou restriction d’audience, une nouvelle consultation applique le droit courant et ne confirme pas le succès d’une interaction devenue interdite. |
| EF-20.5 | Bloqué par arbitrage | Définir les audiences disponibles, la valeur par défaut, le changement après publication, la relation avec l’appartenance à un groupe et la portée du partage hors session. |

## Parcours principaux

1. **Choisir** : l’auteur ouvre le sélecteur, choisit une audience disponible et la retrouve clairement avant publication.
2. **Consulter** : le lecteur ouvre un post depuis le fil, un média ou un lien. S’il est autorisé, l’accès ne change pas selon le chemin ; sinon il voit un état inaccessible sans aperçu réservé.
3. **Perdre un droit** : une amitié est retirée ou une audience est réduite. Lors d’une nouvelle consultation, l’ancienne relation ne donne plus accès ; une action lancée depuis une vue ancienne est refusée si son droit a disparu.

## États et cas limites

| Lecteur face à un post « Amis » | Consultation proposée au MVP |
| --- | --- |
| Auteur du post | Oui. |
| Ami actuel et non exclu par une règle applicable | Oui. |
| Demandeur ou destinataire d’une invitation en attente | Non. |
| Non-ami ou visiteur sans session | Non, même avec le lien ou l’adresse d’un média joint. |
| Ancien ami | Non lors de la prochaine consultation. |
| Ami soumis à un blocage ; ami hors d’un groupe requis | Priorité et interaction entre règles à faire approuver. |

## Critères d’acceptation

- **CA-20.1 [EF-20.1, confirmé]** Étant donné la création du post Lisbonne réglée sur « Amis », quand le détail du même exemple s’affiche, alors il indique « Amis » ; aucun défaut global n’est inféré.
- **CA-20.2 [EF-20.2, proposition MVP]** Étant donné un post « Amis » et un ami admissible, quand cet ami ouvre le même post depuis la Galerie puis depuis son lien, alors le post est accessible dans les deux cas.
- **CA-20.3 [EF-20.2, proposition MVP]** Étant donné une demande d’ami en attente, quand le destinataire ouvre un lien vers un post « Amis » de l’autre membre, alors la demande ne lui donne pas accès.
- **CA-20.4 [EF-20.3, proposition MVP]** Étant donné un post « Amis » et un lecteur non autorisé, quand ce lecteur ouvre le post ou un lien de média joint, alors ni le média ni l’aperçu du post ne lui sont présentés.
- **CA-20.5 [EF-20.4, proposition MVP]** Étant donné un ancien ami qui a conservé le lien, quand il rouvre le post après retrait de la relation, alors la vue ne contient ni légende ni commentaires du post.
- **CA-20.6 [EF-20.4, proposition MVP]** Étant donné une vue précédemment ouverte par un ami, quand son droit disparaît et qu’il tente de réagir, alors l’action ne s’affiche pas comme réussie.

## Points à valider

- « Public » signifie-t-il visible par tous les membres ou aussi hors connexion ? Existe-t-il « Moi uniquement », des listes personnalisées ou des audiences de groupe ?
- Quelle audience présélectionner ? L’auteur peut-il la changer après publication, et que deviennent les partages déjà envoyés ?
- Comment combiner audience de publication, statut de groupe, blocage et accès direct à une pièce jointe ?

## Références

- Quatre maquettes de publication validées le 7 décembre 2026 ; carrousel Lisbonne et audience « Amis ».
- [Relations et invitations](spec-19-relations-et-invitations.md) · [Profils publics](spec-18-profils-publics.md) · [Blocage et masquage](spec-21-blocage-et-masquage.md).
