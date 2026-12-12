# CT-06 · Réactions, commentaires et partage

[Sommaire](README.md) · [Exigences](../exigences/ex-06-interactions.md) · [Critères de la spec](../../specs/spec-06-interactions.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-06-1

- **Variante d’interface** — Annuler au clavier puis sélectionner et retirer une réaction avec annonce du résultat. Après échec de « Envoyer le commentaire », garder la saisie et réessayer sans doublon. [Détail](../../specs/spec-06-interactions.md#interface-et-vérification)

- **Références :** CA-06.1 · EF-06.1.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Premier post Classique sans réaction du membre ; compteur visible.
- **Action :** Ouvrir le sélecteur, survoler J’adore sans confirmer, fermer puis revoir le compteur.
- **Attendu :** Survoler « J’adore » ne modifie ni la réaction ni le compteur.
- **Résultat réel :** non exécuté.

## CT-06-2

- **Références :** CA-06.2 · EF-06.1.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Un post Amis commentable et une seconde session hors audience.
- **Action :** Rédiger un commentaire sans l’envoyer, inspecter la liste, puis partager le lien et l’ouvrir dans la seconde session.
- **Attendu :** Une réponse non envoyée n’apparaît pas dans la liste ; le partage ne modifie pas l’audience du post.
- **Résultat réel :** non exécuté.
