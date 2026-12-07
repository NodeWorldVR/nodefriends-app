# CT-39 · Liens directs, états d’accès et navigation

[Sommaire](README.md) · [Exigences](../exigences/ex-39-liens-et-perte-acces.md) · [Critères de la spec](../../specs/spec-39-liens-et-perte-acces.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-39-1

- **Références :** CA-39.1 · EF-39.1.
- **Portée :** Confirmé.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** le post est ouvert depuis Galerie.
- **Attendu :** l’action de retour y mène.
- **Résultat réel :** non exécuté.

## CT-39-2

- **Références :** CA-39.2 · EF-39.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un post réservé à une audience.
- **Action :** Exécuter : un lecteur hors audience suit son lien.
- **Attendu :** il ne voit ni contenu, ni extrait de légende, ni miniature (proposition).
- **Résultat réel :** non exécuté.

## CT-39-3

- **Références :** CA-39.3 · EF-39.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un changement d’audience pendant une consultation.
- **Action :** Exécuter : le lecteur tente de commenter.
- **Attendu :** l’action ne réussit pas sans droit (proposition).
- **Résultat réel :** non exécuté.

## CT-39-4

- **Références :** CA-39.4 · EF-39.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un service temporairement indisponible.
- **Action :** Exécuter : l’écran reçoit une erreur.
- **Attendu :** il n’affirme pas que l’auteur a supprimé la publication (proposition).
- **Résultat réel :** non exécuté.

## CT-39-5

- **Références :** CA-39.5 · EF-39.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un lien Public et un lien Amis.
- **Action :** Exécuter : un visiteur anonyme les ouvre.
- **Attendu :** seul le premier donne accès au post.
- **Résultat réel :** non exécuté.

## CT-39-6

- **Références :** CA-39.6 · EF-39.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un post Public d’un membre qui a bloqué un autre compte.
- **Action :** Exécuter : ce compte ouvre le lien connecté.
- **Attendu :** le post est masqué ; un lecteur anonyme peut néanmoins ouvrir le même post.
- **Résultat réel :** non exécuté.

## CT-39-M1 · Nouvelle demande média après retrait du droit

- **Références :** ADR-014 · T-39.03 · EF-39.2 · CA-39.2.
- **Portée :** Recette de l’exigence ADR-014 ; diffusion à décider.
- **Préconditions :** Auteur, ami, autre compte, MP4 « Amis », sessions et caches isolés.

### Actions

1. Lire avec l’ami, puis avancer à une zone non reçue ; établir un témoin réseau.
2. Retirer le droit et rouvrir l’ancien lien dans une session de l’ancien ami sans cache.
3. Sur le lecteur encore ouvert, avancer vers une autre zone non reçue ; observer la réponse réseau.

### Attendu

Aucun nouveau contenu ni aperçu privé après retrait. Distinguer une nouvelle lecture réseau des octets déjà reçus, et un refus d’accès d’un incident de lecture. Ne pas inférer un effacement client ni autoriser un délai de grâce non décidé.

**Résultat réel :** non exécuté.
