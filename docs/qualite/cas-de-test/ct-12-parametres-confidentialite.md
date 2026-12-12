# CT-12 · Paramètres : Confidentialité

[Sommaire](README.md) · [Exigences](../exigences/ex-12-parametres-confidentialite.md) · [Critères de la spec](../../specs/spec-12-parametres-confidentialite.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-12-1

- **Références :** CA-12.1 · EF-12.2.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Compte de test dont l’audience initiale est Amis.
- **Action :** Choisir Public pour un seul post et publier ; ouvrir ensuite une nouvelle composition.
- **Attendu :** L’audience choisie pour un post ne modifie pas automatiquement la préférence par défaut.
- **Résultat réel :** non exécuté.

## CT-12-2

- **Variante d’interface** — Comparer l’information affichée pour un ami, un inconnu, un ancien ami avec fil accepté et un compte bloqué. Aucun sélecteur local ne promet de filtrer les demandes. [Détail](../../specs/spec-12-parametres-confidentialite.md#interface-et-vérification)

- **Références :** CA-12.2 · EF-12.1 · EF-12.3.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Deux comptes, post réservé et son lien de test connu du compte non autorisé.
- **Action :** Ouvrir le lien avec un compte admissible, puis avec le compte hors audience dans une session indépendante.
- **Attendu :** Les contrôles de visibilité s’appliquent aussi lorsque quelqu’un tente d’accéder à un contenu par lien direct.
- **Résultat réel :** non exécuté.
