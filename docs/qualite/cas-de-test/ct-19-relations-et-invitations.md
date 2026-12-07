# CT-19 · Relations et invitations entre membres

[Sommaire](README.md) · [Exigences](../exigences/ex-19-relations-et-invitations.md) · [Critères de la spec](../../specs/spec-19-relations-et-invitations.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-19-1

- **Références :** CA-19.1 · EF-19.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : le layout desktop connecté.
- **Action :** Exécuter : le membre ouvre « Amis ».
- **Attendu :** il voit les demandes et la liste d’amis.
- **Résultat réel :** non exécuté.

## CT-19-2

- **Références :** CA-19.2 · EF-19.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : qu’A et B ne sont pas amis.
- **Action :** Exécuter : A envoie deux fois la même demande.
- **Attendu :** B ne reçoit qu’une demande en attente.
- **Résultat réel :** non exécuté.

## CT-19-3

- **Références :** CA-19.3 · EF-19.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : une demande reçue et active.
- **Action :** Exécuter : B l’accepte.
- **Attendu :** la demande disparaît de sa liste et A comme B voient l’amitié.
- **Résultat réel :** non exécuté.

## CT-19-4

- **Références :** CA-19.4 · EF-19.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que B a refusé la demande.
- **Action :** Exécuter : un écran ancien tente une acceptation.
- **Attendu :** aucune amitié n’est créée.
- **Résultat réel :** non exécuté.

## CT-19-5

- **Références :** CA-19.5 · EF-19.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : qu’A a annulé sa demande.
- **Action :** Exécuter : B rouvre sa liste.
- **Attendu :** il ne peut plus l’accepter.
- **Résultat réel :** non exécuté.

## CT-19-6

- **Références :** CA-19.6 · EF-19.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : qu’A et B sont amis.
- **Action :** Exécuter : A retire B.
- **Attendu :** B ne figure plus dans sa liste et A ne figure plus dans celle de B.
- **Résultat réel :** non exécuté.

## CT-19-7

- **Références :** CA-19.7 · EF-19.6.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : deux amis.
- **Action :** Exécuter : l’un bloque l’autre puis le débloque.
- **Attendu :** ils ne sont plus amis et le déblocage seul ne rétablit pas la relation.
- **Résultat réel :** non exécuté.
