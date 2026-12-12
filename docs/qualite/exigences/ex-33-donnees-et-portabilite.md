# EX-33 · Données personnelles et portabilité

[Sommaire](README.md) · [SPEC-33](../../specs/spec-33-donnees-et-portabilite.md) · [Cas de test](../cas-de-test/ct-33-donnees-et-portabilite.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-33.1 | Confirmé | Paramètres → Compte montre « Télécharger mes données » et « Fermer mon compte NodeFriends ». Le parcours à livrer doit distinguer fermeture confirmée, délai de 30 jours pour annuler et fermeture devenue définitive ; la maquette ne montre pas ces étapes. | [CT-33.1](../cas-de-test/ct-33-donnees-et-portabilite.md#ct-33-1) |
| EF-33.2 | Confirmé | Permettre au membre d’exporter ses données NodeFriends avant de fermer. États de préparation, format et contenu de l’export ne sont pas validés. | [CT-33.2](../cas-de-test/ct-33-donnees-et-portabilite.md#ct-33-2) |
| EF-33.3 | Proposition MVP | Limiter la remise de l’export au titulaire autorisé. Un lien partagé, un autre compte ou une demande devenue inaccessible ne doit pas donner accès à un export privé. | [CT-33.3](../cas-de-test/ct-33-donnees-et-portabilite.md#ct-33-3) |
| EF-33.4 | Confirmé | Avant la confirmation, expliquer que la fermeture ne concerne que NodeFriends ; elle ne ferme pas le compte NodeWorld VR et ne supprime pas l’historique partagé Messenger. | [CT-33.4](../cas-de-test/ct-33-donnees-et-portabilite.md#ct-33-4), [CT-33.6](../cas-de-test/ct-33-donnees-et-portabilite.md#ct-33-6) |
| EF-33.5 | Confirmé | Après confirmation, retirer de l’affichage profil, posts, commentaires et couper l’accès NodeFriends. L’annulation reste possible pendant 30 jours ; faute d’annulation dans ce délai, la fermeture devient définitive. Ne pas promettre un effacement physique à cette date. | [CT-33.5](../cas-de-test/ct-33-donnees-et-portabilite.md#ct-33-5), [CT-33.7](../cas-de-test/ct-33-donnees-et-portabilite.md#ct-33-7), [CT-33.8](../cas-de-test/ct-33-donnees-et-portabilite.md#ct-33-8) |
| EF-33.6 | Après MVP / proposition | Étudier la réutilisation des contenus exportés, par exemple un import ou une migration volontaire ; l’existence d’un export ne valide aucun format ni compatibilité externe. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-33-donnees-et-portabilite.md#points-à-valider).

**Précision validée sur EF-33.2 :** tout ZIP demandé avant fermeture peut finir de se préparer et reste accessible au titulaire après reconnexion, sans réactivation, 24 h à compter de sa préparation. Voir [E2E-15](../e2e/e2e-15.md).
