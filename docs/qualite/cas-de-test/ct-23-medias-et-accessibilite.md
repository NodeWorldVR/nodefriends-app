# CT-23 · Médias et accessibilité

[Sommaire](README.md) · [Exigences](../exigences/ex-23-medias-et-accessibilite.md) · [Critères de la spec](../../specs/spec-23-medias-et-accessibilite.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-23-1

- **Références :** CA-23.1 · EF-23.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un carrousel de trois photos.
- **Action :** Exécuter : le post s’ouvre depuis la Galerie.
- **Attendu :** la première image enregistrée et le compteur sont visibles.
- **Résultat réel :** non exécuté.

## CT-23-2

- **Références :** CA-23.2 · EF-23.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : trois aperçus.
- **Action :** Exécuter : le deuxième est retiré.
- **Attendu :** les deux autres conservent leur ordre.
- **Résultat réel :** non exécuté.

## CT-23-3

- **Références :** CA-23.3 · EF-23.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un média refusé et un média valide.
- **Action :** Exécuter : l’auteur corrige.
- **Attendu :** seul l’élément refusé est à remplacer ou retirer.
- **Résultat réel :** non exécuté.

## CT-23-4

- **Références :** CA-23.4 · EF-23.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : la navigation au clavier.
- **Action :** Exécuter : l’auteur déplace la dernière vignette en tête.
- **Attendu :** l’ordre visible et annoncé correspondent.
- **Résultat réel :** non exécuté.

## CT-23-5

- **Références :** CA-23.5 · EF-23.5.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un lecteur d’écran.
- **Action :** Exécuter : un lecteur ou un carrousel reçoit le focus.
- **Attendu :** la fonction des commandes et, pour le carrousel, la position sont compréhensibles.
- **Résultat réel :** non exécuté.

## CT-23-6

- **Références :** CA-23.6 · EF-23.1, EF-23.7.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : le compositeur du MVP.
- **Action :** Exécuter : l’auteur ouvre « Médias ».
- **Attendu :** les quatre familles sont disponibles ; les règles d’admission correspondent aux formats et limites validés.
- **Résultat réel :** non exécuté.

## CT-23-7

- **Références :** CA-23.7 · EF-23.7.
- **Portée :** Confirmé.
- **Préconditions :** Un témoin conforme par format et des fichiers proches de chaque plafond ; voir CT-23-M1.
- **Action :** Jouer la matrice CT-23-M1 en isolant poids, durée, nombre de photos, format et ratio.
- **Attendu :** Tester chaque format admis, puis un format non admis par famille ; accepter exactement les plafonds et refuser leur dépassement. Vérifier 10 photos par publication puis 11, le poids par photo, les plafonds de poids et de durée séparément, et le ratio 9:16 des Shorts.
- **Résultat réel :** non exécuté.

## CT-23-M1 · Frontières des quatre familles de médias

- **Références :** ADR-020 · EF-23.7 · CA-23.7.
- **Portée :** Confirmé (valeurs) ; unités techniques et encodages à cadrer.
- **Préconditions :** Préparer des fichiers fictifs lisibles, mesurer avant essai le format, la taille et la durée ; quand une dimension varie, garder les autres conformes.

### Actions

| Famille | Témoin conforme | Exercices indépendants |
| --- | --- | --- |
| Photo | JPEG, PNG, WebP ; 10 photos valides de 10 Mo ou moins | Pour chaque format : une photo sous, à et au-dessus de 10 Mo ; en essai distinct, 10 puis 11 petites photos ; fichier d’une famille non admise comme photo |
| Musique | MP3 et M4A, ≤ 10 min et ≤ 50 Mo | Durée sous/à/au-dessus de 10 min, taille sous/à/au-dessus de 50 Mo, fichier non MP3/M4A |
| Vidéo classique | MP4, ≤ 5 min et ≤ 250 Mo | Durée sous/à/au-dessus de 5 min, taille sous/à/au-dessus de 250 Mo, fichier non MP4 |
| Short | MP4 vertical 9:16, ≤ 90 s et ≤ 150 Mo | Durée sous/à/au-dessus de 90 s, taille sous/à/au-dessus de 150 Mo, ratios 16:9 et 1:1, fichier non MP4 |

### Attendu

Les plafonds sont inclusifs et cumulatifs. Le média répondant à toutes les règles produit est admis pour sa famille ; celui qui échoue n’est pas admis dans ce parcours. L’encodage réel, le libellé et le mode de correction ne sont pas figés. Noter la conversion Mo/octets et la précision de la durée une fois décidées avant de générer les extrêmes techniques.

**Résultat réel :** non exécuté.
