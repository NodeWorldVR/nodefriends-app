# SPEC-39 — Liens directs, états d’accès et navigation

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Garantir un comportement compréhensible lorsqu’un membre suit un lien ou perd une permission.

## Acteurs et préconditions

Visiteur non connecté ; membre autorisé ; membre sans droit ; auteur d’un lien partagé.

## Exigences fonctionnelles

- **EF-39.1** — **Confirmé.** Après avoir ouvert une publication depuis Galerie, « Retour à la Galerie » reste disponible même après actualisation dans le même onglet et avec le même compte. Un lien direct ou partagé ne transporte pas cette provenance.
- **EF-39.2** — **Proposition MVP.** L’accès par lien ne crée aucun droit. Le post, son média, son aperçu et ses commentaires suivent la même politique de visibilité.
- **Accès hors connexion — Confirmé.** Un visiteur déconnecté voit le même écran neutre et le bouton **Connexion** si le contenu n’existe pas, a été retiré ou n’est pas lisible. Aucun auteur, média, extrait ni détail de la restriction n’est révélé. Le lien de connexion conserve le chemin local du détail ; après identification, seuls les liens autorisés peuvent être repris.
- **EF-39.3** — **Proposition MVP.** Distinguer session à rétablir, contenu non disponible et panne générale pour les utilisateurs qui peuvent recevoir cette information sans fuite.
- **EF-39.4** — **Proposition MVP.** Un lecteur ayant perdu l’accès depuis un chargement précédent ne peut pas poursuivre une interaction. Il reçoit un retour lisible sans révéler la raison d’un blocage personnel.
- **EF-39.5** — **Confirmé.** Un post explicitement Public est lisible hors connexion par lien direct ; un post Amis ne l’est pas. Un blocage entre comptes connectés masque le Public pour le compte concerné, sans appliquer cette règle relationnelle au visiteur anonyme.

## Parcours principaux

1. Ouvrir le détail depuis Galerie puis revenir sans passer par un nouveau menu.
2. Ouvrir un lien partagé une fois connecté avec un compte de test autorisé, puis avec un compte sans droit.
3. Répéter après retrait du post, changement d’audience et perte de session.

## États et cas limites

- L’étiquette de retour dépend de l’entrée de navigation et non d’un paramètre d’URL. Un ancien paramètre de provenance est ignoré.
- Un message d’erreur peut rester générique pour un visiteur qui n’a pas le droit de connaître l’existence d’un contenu.
- Définir la réapparition éventuelle d’un contenu après déblocage avant de documenter le comportement.

## Critères d’acceptation

- [x] **CA-39.1** — Quand le post est ouvert depuis Galerie, alors l’action de retour y mène.
- [x] **CA-39.2** — Étant donné un post réservé à une audience, quand un lecteur hors audience suit son lien, alors il ne voit ni contenu, ni extrait de légende, ni miniature (proposition).
- [ ] **CA-39.3** — Étant donné un changement d’audience pendant une consultation, quand le lecteur tente de commenter, alors l’action ne réussit pas sans droit (proposition).
- [ ] **CA-39.4** — Étant donné un service temporairement indisponible, quand l’écran reçoit une erreur, alors il n’affirme pas que l’auteur a supprimé la publication (proposition).
- [x] **CA-39.5** — Étant donné un lien Public et un lien Amis, quand un visiteur anonyme les ouvre, alors seul le premier donne accès au post.
- [ ] **CA-39.6** — Étant donné un post Public d’un membre qui a bloqué un autre compte, quand ce compte ouvre le lien connecté, alors le post est masqué ; un lecteur anonyme peut néanmoins ouvrir le même post.

## Points à valider

- Aperçus externes, indexation et interactions invité ne sont pas décidés par la lecture par lien.
- Quels libellés pour un post retiré ou inaccessible ?


## Références

- [Sommaire des spécifications](README.md)
- [SPEC-05 : detail publication](spec-05-detail-publication.md)
- [SPEC-12 : parametres confidentialite](spec-12-parametres-confidentialite.md)
- [SPEC-20 : droits et audiences](spec-20-droits-et-audiences.md)
- [SPEC-21 : blocage et masquage](spec-21-blocage-et-masquage.md)
- [SPEC-25 : enregistres et partage](spec-25-enregistres-et-partage.md)
- [ADR-010 · Identité et SSO](../adrs/adr-010-identite-et-sso.md). Le SSO authentifie le membre, sans élargir les droits sur la destination.
- [ADR-015 — Publication et visibilité](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-017 — Messagerie partagée et blocage](../adrs/adr-017-messagerie-partagee-et-blocage.md)
