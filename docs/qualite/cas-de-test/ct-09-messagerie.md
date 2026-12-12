# CT-09 · Messagerie

[Sommaire](README.md) · [Exigences](../exigences/ex-09-messagerie.md) · [Critères de la spec](../../specs/spec-09-messagerie.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-09-1

- **Références :** CA-09.1 · EF-09.1.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Deux conversations autorisées aux contenus distinctifs, vue desktop.
- **Action :** Sélectionner la première conversation puis la seconde. Observer le destinataire et la colonne d’historique à chaque sélection.
- **Attendu :** La colonne de droite montre uniquement la conversation sélectionnée.
- **Résultat réel :** non exécuté.

## CT-09-2

- **Variante d’interface** — Après rupture d’amitié, conserver un fil accepté. Après blocage, vérifier la lecture seule des deux côtés. Une relance autorisée ne crée aucun doublon. [Détail](../../specs/spec-09-messagerie.md#interface-et-vérification)

- **Références :** CA-09.2 · EF-09.2.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Un échange de test, son lien connu du compte tiers, et une erreur réseau simulée dans une session expéditeur autorisée.
- **Action :** Ouvrir le lien avec le tiers. Depuis la session autorisée, provoquer un échec d’envoi et vérifier l’état après rafraîchissement.
- **Attendu :** Un compte non autorisé n’a pas accès à l’historique. Une tentative échouée n’apparaît pas comme envoyée.
- **Résultat réel :** non exécuté.

## CT-09-3

- **Références :** CA-09.3 · EF-09.3.
- **Portée :** Confirmé, à vérifier en staging.
- **Préconditions :** Préparer : une même paire de comptes.
- **Action :** Exécuter : un message est envoyé depuis NodeFriends puis un autre depuis Messenger.
- **Attendu :** ils figurent dans le même fil dans les deux applications ; à vérifier en staging.
- **Résultat réel :** non exécuté.
