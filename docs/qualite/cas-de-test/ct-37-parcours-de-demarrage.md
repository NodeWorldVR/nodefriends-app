# CT-37 · Première utilisation et démarrage à vide

[Sommaire](README.md) · [Exigences](../exigences/ex-37-parcours-de-demarrage.md) · [Critères de la spec](../../specs/spec-37-parcours-de-demarrage.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-37-1

- **Variante d’interface** — Sans ami ni groupe, accéder à la création sans autorisation facultative. Une panne propose Réessayer et ne déclenche ni cet accueil ni un remplissage hors réseau. [Détail](../../specs/spec-37-parcours-de-demarrage.md#interface-et-vérification)

- **Références :** CA-37.1 · EF-37.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un compte sans publications, amis ni groupes.
- **Action :** Exécuter : son premier fil s’ouvre.
- **Attendu :** l’état vide indique comment démarrer sans afficher des données fictives (proposition).
- **Résultat réel :** non exécuté.

## CT-37-2

- **Références :** CA-37.2 · EF-37.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que le membre ignore la permission navigateur.
- **Action :** Exécuter : il continue.
- **Attendu :** il peut lire le réseau sans l’activer (proposition).
- **Résultat réel :** non exécuté.

## CT-37-3

- **Références :** CA-37.3 · rapprochement EF non établi.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un appareil incompatible avec l’IA.
- **Action :** Exécuter : un membre rejoint NodeFriends.
- **Attendu :** la première utilisation n’exige pas le modèle.
- **Résultat réel :** non exécuté.

## CT-37-4

- **Références :** CA-37.4 · rapprochement EF non établi.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que l’étape d’accès n’est pas terminée.
- **Action :** Exécuter : le membre revient.
- **Attendu :** le parcours ne l’affiche pas comme déjà connecté (proposition).
- **Résultat réel :** non exécuté.

## CT-37-5

- **Références :** CA-37.5 · EF-37.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un compte encore en attente du jeu.
- **Action :** Exécuter : il reçoit l’invitation et ouvre NodeFriends.
- **Attendu :** il peut entrer dans la bêta sans être admis au jeu.
- **Résultat réel :** non exécuté.

## CT-37-6

- **Références :** CA-37.6 · EF-37.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un compte identifié mais sans invitation NodeFriends.
- **Action :** Exécuter : il tente d’entrer dans la partie membre pendant la bêta.
- **Attendu :** cette partie ne s’ouvre pas, même s’il est admis au jeu.
- **Résultat réel :** non exécuté.
