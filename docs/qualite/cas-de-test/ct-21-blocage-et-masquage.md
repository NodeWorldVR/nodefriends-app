# CT-21 · Blocage et masquage

[Sommaire](README.md) · [Exigences](../exigences/ex-21-blocage-et-masquage.md) · [Critères de la spec](../../specs/spec-21-blocage-et-masquage.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-21-1

- **Références :** CA-21.1 · EF-21.1.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un membre qui ouvre « Bloquer ».
- **Action :** Exécuter : il annule la confirmation.
- **Attendu :** son état relationnel ne change pas.
- **Résultat réel :** non exécuté.

## CT-21-2

- **Références :** CA-21.2 · EF-21.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un blocage applicable.
- **Action :** Exécuter : une invitation d’ami directe est tentée depuis une page ancienne.
- **Attendu :** aucune invitation n’est indiquée comme envoyée.
- **Résultat réel :** non exécuté.

## CT-21-3

- **Références :** CA-21.3 · EF-21.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : deux comptes avec un échange existant après blocage.
- **Action :** Exécuter : l’un essaie d’envoyer un nouveau message direct.
- **Attendu :** aucun message n’est transmis.
- **Résultat réel :** non exécuté.

## CT-21-4

- **Références :** CA-21.4 · EF-21.3.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un blocage actif.
- **Action :** Exécuter : son auteur le lève.
- **Attendu :** l’amitié terminée n’est pas recréée.
- **Résultat réel :** non exécuté.

## CT-21-5

- **Références :** CA-21.5 · EF-21.4.
- **Portée :** Après MVP / proposition.
- **Préconditions :** Préparer : deux lecteurs autorisés d’un post.
- **Action :** Exécuter : le premier masque le post.
- **Attendu :** sa vue n’affiche plus l’élément et le second continue de pouvoir le lire.
- **Résultat réel :** non exécuté.

## CT-21-6

- **Références :** CA-21.6 · EF-21.4.
- **Portée :** Après MVP / proposition.
- **Préconditions :** Préparer : un contenu nouvellement masqué.
- **Action :** Exécuter : le membre annule le masquage.
- **Attendu :** le contenu réapparaît s’il est toujours accessible.
- **Résultat réel :** non exécuté.

## CT-21-7

- **Références :** CA-21.7 · EF-21.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un message antérieur au blocage.
- **Action :** Exécuter : chacun rouvre le fil partagé.
- **Attendu :** il reste lisible sans possibilité d’envoi ; aucune suppression n’a lieu.
- **Résultat réel :** non exécuté.

## CT-21-8

- **Références :** CA-21.8 · EF-21.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : deux membres d’un groupe commun.
- **Action :** Exécuter : un blocage existe entre eux.
- **Attendu :** leurs profils et publications ne leur sont pas affichés l’un à l’autre lorsqu’ils sont connectés.
- **Résultat réel :** non exécuté.
