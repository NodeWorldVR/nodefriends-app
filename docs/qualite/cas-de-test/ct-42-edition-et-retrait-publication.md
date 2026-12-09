# CT-42 · Édition, retrait et changements d’audience

[Sommaire](README.md) · [Exigences](../exigences/ex-42-edition-et-retrait-publication.md) · [Critères de la spec](../../specs/spec-42-edition-et-retrait-publication.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-42-1

- **Références :** CA-42.1 · EF-42.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un lecteur non autorisé.
- **Action :** Exécuter : il tente de modifier le post via une ancienne vue.
- **Attendu :** la publication ne change pas (proposition).
- **Résultat réel :** non exécuté.

## CT-42-2

- **Références :** CA-42.2 · EF-42.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : une correction qui échoue.
- **Action :** Exécuter : l’auteur revient au détail.
- **Attendu :** la dernière version confirmée ne change pas (proposition).
- **Résultat réel :** non exécuté.

## CT-42-3

- **Références :** CA-42.3 · EF-42.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** le retrait est annulé à l’étape de confirmation.
- **Attendu :** le post reste visible à son audience (proposition).
- **Résultat réel :** non exécuté.

## CT-42-4

- **Références :** CA-42.4 · EF-42.2, EF-42.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** le retrait est confirmé.
- **Attendu :** les lecteurs ordinaires n’ouvrent plus le post ni ses contenus associés (proposition).
- **Résultat réel :** non exécuté.

## CT-42-5

- **Références :** CA-42.5 · EF-42.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un changement d’audience.
- **Action :** Exécuter : un ancien lecteur hors audience ouvre son favori.
- **Attendu :** il n’accède plus à l’original (proposition).
- **Résultat réel :** non exécuté.

**Recette locale :** `tests/e2e-db/publication-lifecycle.spec.ts` valide correction et révision concurrente, remplacement d’une photo, interactions conservées, cloison des anciens commentaires et réponses, perte d’amitié, retrait et ancien lien, favoris, restauration et refus après trente jours. `tests/publication-lifecycle.unit.test.ts` couvre le plafond des commentaires et l’échéance exacte.

Le même parcours vérifie qu’un signalement rattaché à un ancien média ne bascule pas sur son remplaçant ; la révision du lien de signalement est revérifiée par le serveur.
