# CT-35 · Composition du fil et cohérence des vues

[Sommaire](README.md) · [Exigences](../exigences/ex-35-composition-du-fil.md) · [Critères de la spec](../../specs/spec-35-composition-du-fil.md#critères-dacceptation)

**État : recette locale partielle.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-35-1

- **Références :** CA-35.1 · EF-35.1.
- **Portée :** Confirmé.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** un membre ouvre Classique puis Galerie.
- **Attendu :** chaque onglet montre sa représentation sans créer un sous-onglet supplémentaire.
- **Résultat réel :** conforme en local (Playwright/PostgreSQL).

## CT-35-2

- **Références :** CA-35.2 · EF-35.3.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un post texte seul visible.
- **Action :** Exécuter : le membre ouvre la Galerie.
- **Attendu :** aucune tuile n’est présentée pour ce post.
- **Résultat réel :** conforme en local (Playwright/PostgreSQL).

## CT-35-3

- **Références :** CA-35.3 · EF-35.3.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un post avec plusieurs médias.
- **Action :** Exécuter : la tuile est ouverte.
- **Attendu :** la publication a une unique tuile qui représente son premier média dans l’ordre de publication et ouvre le bon détail.
- **Résultat réel :** conforme en local (Playwright/PostgreSQL).

## CT-35-4

- **Références :** CA-35.4 · EF-35.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un post devenu privé pour le lecteur.
- **Action :** Exécuter : il recharge Classique, Galerie ou Shorts.
- **Attendu :** il n’y figure plus (proposition).
- **Résultat réel :** non exécuté.

## CT-35-5

- **Références :** CA-35.5 · rapprochement EF non établi.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : une erreur de chargement.
- **Action :** Exécuter : elle est affichée.
- **Attendu :** elle ne se présente pas comme un fil réellement vide (proposition).
- **Résultat réel :** non exécuté.

## CT-35-6

- **Références :** CA-35.6 · EF-35.4.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : des contenus autorisés de dates connues venant du membre, d’un ami, d’un groupe rejoint et d’un auteur public hors réseau.
- **Action :** Exécuter : les trois modes MVP sont ouverts.
- **Attendu :** seuls les contenus éligibles des trois premières sources apparaissent et chacun suit l’ordre décroissant des dates.
- **Résultat réel :** non exécuté.

## CT-35-7

- **Références :** CA-35.7 · EF-35.5, EF-35.6.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une mise en avant activée après le lancement.
- **Action :** Exécuter : les données sont suffisantes, quand on compare pour chacun des trois modes les résultats complets avec et sans l’affinage IA local.
- **Attendu :** aucun contenu éligible à ce mode n’est retiré, aucune audience n’est élargie et aucun mode IA supplémentaire n’apparaît ; seul l’ordre de mise en avant peut varier.
- **Résultat réel :** non exécuté.
