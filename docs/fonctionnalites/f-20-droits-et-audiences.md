# F-20 — Droits et audiences des contenus

- **Lot indicatif :** Socle bêta ; catalogue d’audiences à arbitrer
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-20 · Droits et audiences des contenus](../specs/spec-20-droits-et-audiences.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Rendre prévisible qui peut voir une publication et ses médias, indépendamment du chemin d’accès, et éviter qu’une indication de partage soit interprétée comme un changement d’audience.

## Acteurs et contexte

- Auteur qui compose puis publie ; lecteur pouvant être ami, non-ami, hors session ou membre d’un groupe.
- Une publication peut être présentée dans Classique, Galerie, Shorts, un profil ou sa page de détail, si son format et ses droits le permettent.
- Cet écran ne décide ni de la politique des groupes privés ni de l’accès anonyme.

## Périmètre fonctionnel et niveau de validation

- **EF-20.1** — **Confirmé.** La création présente un sélecteur d’audience ; l’exemple Lisbonne est réglé sur « Amis » et le détail du même post indique « Amis ». Cet exemple ne fixe pas une valeur par défaut.
- **EF-20.2** — **Proposition MVP.** Une publication « Amis » est accessible à son auteur et aux amis autorisés. Une demande non acceptée ne suffit pas. Ni l’écran de détail, ni une URL partagée, ni la Galerie ne contournent l’audience.
- **EF-20.3** — **Proposition MVP.** Les médias joints, légendes, commentaires et réactions d’une publication non accessible ne sont pas présentés au lecteur concerné, y compris via un aperçu de lien.
- **EF-20.4** — **Proposition MVP.** Après retrait de l’amitié ou restriction d’audience, une nouvelle consultation applique le droit courant et ne confirme pas le succès d’une interaction devenue interdite.
- **EF-20.5** — **Bloqué par arbitrage.** Définir les audiences disponibles, la valeur par défaut, le changement après publication, la relation avec l’appartenance à un groupe et la portée du partage hors session.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-20.01](../taches/t-20-01-definir-la-matrice-auteur-ami-autre-membre-invite-et-groupe.md) | Définir la matrice auteur, ami, autre membre, invité et groupe | Cadrage fonctionnel |
| [T-20.02](../taches/t-20-02-appliquer-le-droit-de-lecture-aux-contenus-et-apercus-sur-toutes-les-surfaces.md) | Appliquer le droit de lecture aux contenus et aperçus sur toutes les surfaces | Réalisation / intégration |
| [T-20.03](../taches/t-20-03-recetter-la-restriction-daudience-et-la-perte-dun-droit-auparavant-accorde.md) | Recetter la restriction d’audience et la perte d’un droit auparavant accordé | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)

**Décisions liées :** [A-01](../taches/t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md), [A-03](../taches/t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md), [A-07](../taches/t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md), [A-11](../taches/t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

- « Public » signifie-t-il visible par tous les membres ou aussi hors connexion ? Existe-t-il « Moi uniquement », des listes personnalisées ou des audiences de groupe ?
- Quelle audience présélectionner ? L’auteur peut-il la changer après publication, et que deviennent les partages déjà envoyés ?
- Comment combiner audience de publication, statut de groupe, blocage et accès direct à une pièce jointe ?

## Validation de la fonctionnalité

- [ ] **CA-20.1** — Étant donné la création du post Lisbonne réglée sur « Amis », quand le détail du même exemple s’affiche, alors il indique « Amis » ; aucun défaut global n’est inféré.
- [ ] **CA-20.2** — Étant donné un post « Amis » et un ami admissible, quand cet ami ouvre le même post depuis la Galerie puis depuis son lien, alors le post est accessible dans les deux cas.
- [ ] **CA-20.3** — Étant donné une demande d’ami en attente, quand le destinataire ouvre un lien vers un post « Amis » de l’autre membre, alors la demande ne lui donne pas accès.
- [ ] **CA-20.4** — Étant donné un post « Amis » et un lecteur non autorisé, quand ce lecteur ouvre le post ou un lien de média joint, alors ni le média ni l’aperçu du post ne lui sont présentés.
- [ ] **CA-20.5** — Étant donné un ancien ami qui a conservé le lien, quand il rouvre le post après retrait de la relation, alors la vue ne contient ni légende ni commentaires du post.
- [ ] **CA-20.6** — Étant donné une vue précédemment ouverte par un ami, quand son droit disparaît et qu’il tente de réagir, alors l’action ne s’affiche pas comme réussie.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
