# CT-07 · Amis

[Sommaire](README.md) · [Exigences](../exigences/ex-07-amis.md) · [Critères de la spec](../../specs/spec-07-amis.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-07-1

- **Références :** CA-07.1 · EF-07.1.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Un compte recevant deux demandes d’amis distinctes.
- **Action :** Refuser la première, accepter la seconde, puis rouvrir Demandes d’amis et Mes amis.
- **Attendu :** Une demande refusée n’ajoute pas le demandeur à « Mes amis » ; une demande acceptée n’est plus en attente.
- **Résultat réel :** non exécuté.

## CT-07-2

- **Variante d’interface** — Chercher un non-ami avec le filtre local puis depuis la recherche de personnes. Le premier résultat vide ne prétend pas que la personne est absente du réseau. [Détail](../../specs/spec-07-amis.md#interface-et-vérification)

- **Références :** CA-07.2 · EF-07.2.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Deux identités aux noms proches, dont une seule est amie du membre.
- **Action :** Depuis Mes amis, rechercher chacun des noms et comparer les résultats à la liste du membre.
- **Attendu :** La recherche d’un ami ne montre pas des personnes absentes de la liste des amis.
- **Résultat réel :** non exécuté.
