# SPEC-12 — Paramètres : Confidentialité

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Gérer qui peut voir le profil et interagir avec le membre.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-12.1** — La page distingue visibilité du profil, audience par défaut des publications, demandes d’amis, nouveaux messages et comptes bloqués.
- **EF-12.2** — « Amis » est l’audience présélectionnée d’un nouveau post ; l’auteur choisit une autre audience, dont « Public », avant publication. Le mini-profil visible hors connexion se limite à nom affiché, pseudo et avatar.
- **EF-12.3** — **Confirmé.** Le blocage entre comptes connectés suit SPEC-21. La présence d’un réglage de message dans une maquette ne définit pas une nouvelle politique différente de Messenger.

Le blocage est partagé avec NodeWorld VR et Messenger via l’API officielle de NodeWorld. Le membre peut bloquer depuis Amis, une conversation ou une publication connectée. Avant confirmation, NodeFriends annonce les effets sur les trois services. Les demandes d’amis déjà enregistrées chez NodeWorld sont retirées avec l’amitié. Le déblocage s’effectue dans **Paramètres → Confidentialité → Comptes bloqués**, sans restaurer l’amitié. Aucune seconde liste locale n’est créée. Les autres réglages ne sont pas modifiés dans ce lot.

## Parcours principaux

1. Le membre ouvre la rubrique, consulte ses choix puis modifie le réglage voulu. Il peut aussi repérer « Gérer les comptes bloqués ».

## États et cas limites

- À concevoir : confirmation, erreur de modification, compte bloqué ou liste vide.

## Critères d’acceptation

- [ ] **CA-12.1** — L’audience choisie pour un post ne modifie pas automatiquement la préférence par défaut.
- [ ] **CA-12.2** — Les contrôles de visibilité s’appliquent aussi lorsque quelqu’un tente d’accéder à un contenu par lien direct.

## Points à valider

- Catalogue d’audiences additionnelles, effet des changements après publication, modifiabilité de la préférence globale et éventuels contrôles de messagerie compatibles avec les règles partagées.


## Références

- [Sommaire des spécifications](README.md)
- [Paramètres Confidentialité](../maquettes/NodeFriends-parametres-confidentialite.webp)
- [Complément : SPEC-20 · Droits et audiences des contenus](spec-20-droits-et-audiences.md)
- [Complément : SPEC-21 · Blocage et masquage](spec-21-blocage-et-masquage.md)
- [Complément : SPEC-39 — Liens directs, états d’accès et navigation](spec-39-liens-et-perte-acces.md)
- [ADR-015 — Publication et visibilité](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-017 — Messagerie partagée et blocage](../adrs/adr-017-messagerie-partagee-et-blocage.md)
