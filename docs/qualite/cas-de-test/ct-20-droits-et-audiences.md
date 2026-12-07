# CT-20 · Droits et audiences des contenus

[Sommaire](README.md) · [Exigences](../exigences/ex-20-droits-et-audiences.md) · [Critères de la spec](../../specs/spec-20-droits-et-audiences.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-20-1

- **Références :** CA-20.1 · EF-20.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une nouvelle publication.
- **Action :** Exécuter : l’auteur ouvre le compositeur.
- **Attendu :** « Amis » est présélectionné ; s’il choisit « Public » avant publication, le détail indique « Public ».
- **Résultat réel :** non exécuté.

## CT-20-2

- **Références :** CA-20.2 · EF-20.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un post « Amis » et un ami admissible.
- **Action :** Exécuter : cet ami ouvre le même post depuis la Galerie puis depuis son lien.
- **Attendu :** le post est accessible dans les deux cas.
- **Résultat réel :** non exécuté.

## CT-20-3

- **Références :** CA-20.3 · EF-20.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une demande d’ami en attente.
- **Action :** Exécuter : le destinataire ouvre un lien vers un post « Amis » de l’autre membre.
- **Attendu :** la demande ne lui donne pas accès.
- **Résultat réel :** non exécuté.

## CT-20-4

- **Références :** CA-20.4 · EF-20.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un post « Amis » et un lecteur non autorisé.
- **Action :** Exécuter : ce lecteur ouvre le post ou un lien de média joint.
- **Attendu :** ni le média ni l’aperçu du post ne lui sont présentés.
- **Résultat réel :** non exécuté.

## CT-20-5

- **Références :** CA-20.5 · EF-20.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un ancien ami qui a conservé le lien.
- **Action :** Exécuter : il rouvre le post après retrait de la relation.
- **Attendu :** la vue ne contient ni légende ni commentaires du post.
- **Résultat réel :** non exécuté.

## CT-20-6

- **Références :** CA-20.6 · EF-20.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : une vue précédemment ouverte par un ami.
- **Action :** Exécuter : son droit disparaît et qu’il tente de réagir.
- **Attendu :** l’action ne s’affiche pas comme réussie.
- **Résultat réel :** non exécuté.

## CT-20-7

- **Références :** CA-20.7 · EF-20.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un post explicitement Public et un post Amis du même auteur.
- **Action :** Exécuter : un visiteur anonyme ouvre leurs liens respectifs.
- **Attendu :** il peut lire le Public mais ne voit pas le contenu du post Amis.
- **Résultat réel :** non exécuté.

## CT-20-8

- **Références :** CA-20.8 · EF-20.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un post Public et deux comptes qui se bloquent ou dont l’un a bloqué l’autre.
- **Action :** Exécuter : le compte concerné ouvre le lien connecté.
- **Attendu :** le post est masqué ; un lecteur anonyme sans session peut néanmoins lire ce post Public.
- **Résultat réel :** non exécuté.

## CT-20-A1 · Matrice de lecture selon visiteur, relation, groupe et blocage

- **Références :** A-01 · A-03 · A-07 · A-11 · EF-20.2 · EF-20.5 · CA-20.7 · CA-20.8.
- **Portée :** Validé pour Amis et Public, privé et blocage ; groupe ouvert non-membre à arbitrer.
- **Préconditions :** Préparer posts Public, Amis et groupe privé, des auteurs et lecteurs distincts, et un lien direct pour chaque objet.

### Actions

| Contexte | Public | Amis | Privé du groupe |
| --- | --- | --- | --- |
| Auteur du post ou membre autorisé au titre du cas | Accessible si autorisé | Accessible si autorisé | Accessible si membre et autorisé |
| Visiteur anonyme sans session | Accessible par lien | Pas de contenu | Pas de contenu |
| Demande d’amitié non acceptée, non-membre | Accessible par lien | Pas de contenu | Pas de contenu |
| Ami, non-membre du groupe | Accessible par lien | Accessible | Pas de contenu |
| Comptes connectés bloqués, y compris membres du même groupe | Post et profil de l’autre masqués | Pas de contenu de l’autre | Pas de contenu de l’autre |

### Attendu

Attendus de la matrice. Contrôler séparément le lien du post, la vignette et le média associé ; comparer sans session le post Public. Ne pas généraliser à la lecture par les non-membres dans un groupe ouvert.

**Résultat réel :** non exécuté.
