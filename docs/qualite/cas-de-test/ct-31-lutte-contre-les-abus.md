# CT-31 · Prévention des abus

[Sommaire](README.md) · [Exigences](../exigences/ex-31-lutte-contre-les-abus.md) · [Critères de la spec](../../specs/spec-31-lutte-contre-les-abus.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-31-1

- **Références :** CA-31.1 · EF-31.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que le produit refuse qu’A ouvre un échange avec B.
- **Action :** Exécuter : A essaie depuis un raccourci de profil.
- **Attendu :** le refus ne présente ni « B vous a bloqué » ni les réglages de B.
- **Résultat réel :** non exécuté.

## CT-31-2

- **Références :** CA-31.2 · EF-31.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où une demande existe et attend une décision.
- **Action :** Exécuter : l’émetteur répète la même demande involontairement.
- **Attendu :** le destinataire ne reçoit pas une deuxième demande active ni une deuxième alerte pour cette répétition.
- **Résultat réel :** non exécuté.

## CT-31-3

- **Références :** CA-31.3 · EF-31.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où une limitation temporaire vise uniquement l’envoi de demandes.
- **Action :** Exécuter : le membre consulte le fil.
- **Attendu :** la lecture autorisée reste disponible.
- **Résultat réel :** non exécuté.

## CT-31-4

- **Références :** CA-31.4 · EF-31.5.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que le membre choisit uniquement de masquer un post.
- **Action :** Exécuter : il valide ce choix.
- **Attendu :** aucun dossier de modération n’est créé sans signalement distinct.
- **Résultat réel :** non exécuté.

## CT-31-5

- **Références :** CA-31.5 · EF-31.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où une action est refusée avec certitude.
- **Action :** Exécuter : le membre rouvre la vue.
- **Attendu :** l’action n’est pas affichée comme réussie.
- **Résultat réel :** non exécuté.
