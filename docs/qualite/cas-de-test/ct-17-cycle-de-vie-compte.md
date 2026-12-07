# CT-17 · Cycle de vie du compte

[Sommaire](README.md) · [Exigences](../exigences/ex-17-cycle-de-vie-compte.md) · [Critères de la spec](../../specs/spec-17-cycle-de-vie-compte.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-17-1

- **Références :** CA-17.1 · EF-17.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : les paramètres ouverts.
- **Action :** Exécuter : le membre choisit « Compte ».
- **Attendu :** le même shell et son sous-menu intégré restent visibles.
- **Résultat réel :** non exécuté.

## CT-17-2

- **Références :** CA-17.2 · EF-17.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un champ de compte modifiable.
- **Action :** Exécuter : le membre enregistre une valeur acceptée puis rouvre l’écran.
- **Attendu :** cette valeur est affichée.
- **Résultat réel :** non exécuté.

## CT-17-3

- **Références :** CA-17.3 · EF-17.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un champ de compte modifiable.
- **Action :** Exécuter : le membre saisit une valeur refusée.
- **Attendu :** l’écran décrit le problème et n’indique pas de succès.
- **Résultat réel :** non exécuté.

## CT-17-4

- **Références :** CA-17.4 · EF-17.3.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : la confirmation ouverte avec l’explication de la fermeture et de l’export préalable.
- **Action :** Exécuter : le membre annule sans confirmer.
- **Attendu :** son compte reste actif.
- **Résultat réel :** non exécuté.

## CT-17-5

- **Références :** CA-17.5 · EF-17.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un membre qui prépare une fermeture.
- **Action :** Exécuter : il consulte ses options avant confirmation.
- **Attendu :** un export de ses données NodeFriends est disponible dans le parcours.
- **Résultat réel :** non exécuté.

## CT-17-6

- **Références :** CA-17.6 · EF-17.4.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une fermeture confirmée depuis 29 jours.
- **Action :** Exécuter : le titulaire fait vérifier son état.
- **Attendu :** le profil, les posts et les commentaires ne sont plus affichés, l’accès NodeFriends reste fermé et l’annulation est encore possible ; le compte VR et les messages partagés sont inchangés.
- **Résultat réel :** non exécuté.

## CT-17-7

- **Références :** CA-17.7 · EF-17.4.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une fermeture dont le délai de 30 jours est écoulé sans annulation.
- **Action :** Exécuter : le titulaire essaie de l’annuler.
- **Attendu :** elle est définitive et ne réactive pas son espace NodeFriends.
- **Résultat réel :** non exécuté.
