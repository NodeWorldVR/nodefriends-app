# CT-28 · Centre et préférences de notifications

[Sommaire](README.md) · [Exigences](../exigences/ex-28-notifications-centre-et-preferences.md) · [Critères de la spec](../../specs/spec-28-notifications-centre-et-preferences.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-28-1

- **Références :** CA-28.1 · EF-28.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : que le membre ouvre les paramètres validés.
- **Action :** Exécuter : il compare les catégories avec les réglages des canaux.
- **Attendu :** les contrôles ne sont pas confondus.
- **Résultat réel :** non exécuté.

## CT-28-2

- **Références :** CA-28.2 · EF-28.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que le centre MVP contient deux alertes non lues.
- **Action :** Exécuter : le membre marque la première comme lue.
- **Attendu :** la seconde reste non lue.
- **Résultat réel :** non exécuté.

## CT-28-3

- **Références :** CA-28.3 · EF-28.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où une ancienne alerte concerne un post devenu privé.
- **Action :** Exécuter : son destinataire l’ouvre sans droit actuel.
- **Attendu :** aucun texte, auteur masqué ou média de ce post ne lui est révélé.
- **Résultat réel :** non exécuté.

## CT-28-4

- **Références :** CA-28.4 · EF-28.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où une alerte interne correspond à un message privé non lu.
- **Action :** Exécuter : le membre marque seulement l’alerte comme lue.
- **Attendu :** le message reste non lu dans la conversation.
- **Résultat réel :** non exécuté.

## CT-28-5

- **Références :** CA-28.5 · EF-28.5.
- **Portée :** Après MVP / proposition.
- **Préconditions :** Préparer un cas où un canal externe est proposé sans autorisation.
- **Action :** Exécuter : le membre reste sur le canal interne.
- **Attendu :** l’intitulé ne présente pas le canal externe comme actif.
- **Résultat réel :** non exécuté.
