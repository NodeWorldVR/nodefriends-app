# CT-36 · Shorts : lecture, éligibilité et retour

[Sommaire](README.md) · [Exigences](../exigences/ex-36-shorts-lecture-et-publication.md) · [Critères de la spec](../../specs/spec-36-shorts-lecture-et-publication.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-36-1

- **Références :** CA-36.1 · EF-36.1.
- **Portée :** Confirmé.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** le membre ouvre Shorts.
- **Attendu :** le lecteur est immersif et ne contient pas la barre de navigation globale.
- **Résultat réel :** non exécuté.

## CT-36-2

- **Références :** CA-36.2 · EF-36.1.
- **Portée :** Proposition MVP.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** le membre avance verticalement.
- **Attendu :** un seul Short est au premier plan, sans chevauchement audio (proposition pour l’audio).
- **Résultat réel :** non exécuté.

## CT-36-3

- **Références :** CA-36.3 · EF-36.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** le membre quitte le lecteur.
- **Attendu :** il retrouve le Fil d’actualité ; la destination exacte et la position restent à préciser.
- **Résultat réel :** non exécuté.

## CT-36-4

- **Références :** CA-36.4 · EF-36.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un média refusé.
- **Action :** Exécuter : l’auteur essaie de le publier comme Short.
- **Attendu :** l’écran ne le confirme pas comme publié (proposition).
- **Résultat réel :** non exécuté.

## CT-36-5

- **Références :** CA-36.5 · rapprochement EF non établi.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : une vidéo devenue inaccessible.
- **Action :** Exécuter : le membre revient dessus dans le lecteur.
- **Attendu :** le média n’est plus lisible (proposition).
- **Résultat réel :** non exécuté.

## CT-36-6

- **Références :** CA-36.6 · EF-36.5.
- **Portée :** Confirmé.
- **Préconditions :** Un Short témoin MP4 9:16 conforme, puis quatre variantes dont une dimension échoue.
- **Action :** Ajouter chacun via le compositeur Short, relever l’état de validation sans publier les fichiers refusés.
- **Attendu :** Accepter un MP4 vertical 9:16 aux limites de 90 s et 150 Mo ; tester séparément un dépassement de durée, de poids, un MP4 hors 9:16 et un fichier non MP4.
- **Résultat réel :** non exécuté.
