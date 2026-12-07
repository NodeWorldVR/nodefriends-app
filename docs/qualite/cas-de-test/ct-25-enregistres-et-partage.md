# CT-25 · Enregistrés et partage

[Sommaire](README.md) · [Exigences](../exigences/ex-25-enregistres-et-partage.md) · [Critères de la spec](../../specs/spec-25-enregistres-et-partage.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-25-1

- **Références :** CA-25.1 · EF-25.1, EF-25.2.
- **Portée :** Mixte : lire les conditions de la spec et de l’ADR.
- **Préconditions :** Préparer : un lecteur autorisé.
- **Action :** Exécuter : il enregistre puis ouvre **Enregistrés**.
- **Attendu :** une entrée mène au post.
- **Résultat réel :** non exécuté.

## CT-25-2

- **Références :** CA-25.2 · EF-25.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : deux lecteurs ayant enregistré le même post.
- **Action :** Exécuter : l’un le retire.
- **Attendu :** la liste de l’autre ne change pas.
- **Résultat réel :** non exécuté.

## CT-25-3

- **Références :** CA-25.3 · EF-25.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un lien copié pour un post destiné aux amis.
- **Action :** Exécuter : un ami autorisé l’ouvre.
- **Attendu :** il voit le même post, sans changement d’audience.
- **Résultat réel :** non exécuté.

## CT-25-4

- **Références :** CA-25.4 · EF-25.3, EF-25.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : ce même lien.
- **Action :** Exécuter : une personne exclue l’ouvre.
- **Attendu :** aucun contenu du post ne lui est révélé.
- **Résultat réel :** non exécuté.

## CT-25-5

- **Références :** CA-25.5 · EF-25.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un post devenu inaccessible.
- **Action :** Exécuter : on consulte ses enregistrés.
- **Attendu :** il ne divulgue plus d’information et les autres éléments restent consultables.
- **Résultat réel :** non exécuté.
