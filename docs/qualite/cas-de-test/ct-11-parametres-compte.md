# CT-11 · Paramètres : Compte

[Sommaire](README.md) · [Exigences](../exigences/ex-11-parametres-compte.md) · [Critères de la spec](../../specs/spec-11-parametres-compte.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-11-1

- **Références :** CA-11.1 · EF-11.1.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Compte authentifié de test ; aucune donnée réelle dans les preuves.
- **Action :** Ouvrir Paramètres → Compte, puis inspecter les champs et textes affichés sans déclencher d’action.
- **Attendu :** Le mot de passe n’est pas affiché en clair.
- **Résultat réel :** non exécuté.

## CT-11-2

- **Variante d’interface** — Ouvrir puis quitter la confirmation sans effet. Sur deux comptes de test, vérifier l’annulation à J+29 et la fermeture définitive après expiration sans annulation. [Détail](../../specs/spec-11-parametres-compte.md#interface-et-vérification)

- **Références :** CA-11.2 · EF-11.2.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** le membre ouvre « Compte ».
- **Attendu :** aucune fermeture n’est déclenchée. Avant confirmation, l’écran indique le retrait du profil, des posts et des commentaires ainsi que le délai d’annulation.
- **Résultat réel :** non exécuté.
