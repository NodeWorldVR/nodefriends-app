# SPEC-09 — Messagerie

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Retrouver une conversation et écrire un message.

## Acteurs et préconditions

- Membre connecté et autorisé à accéder à la conversation.

## Exigences fonctionnelles

- **EF-09.1** — Sur PC, liste des conversations avec recherche et aperçu, puis conversation sélectionnée avec historique et champ « Écrire un message… ».
- **EF-09.2** — Distinguer une rédaction d’un message envoyé. Appliquer les règles existantes de Messenger décrites dans SPEC-27 ; NodeFriends n’ajoute pas de filtre de contact propre à son interface.
- **EF-09.3** — **Confirmé.** NodeFriends ouvre le même échange que NodeWorld VR Messenger via son API REST et son WebSocket existants. L’historique est partagé, sans second stockage des messages.

- **EF-09.4** — **Confirmé.** En cas de confirmation d’envoi perdue, garder le texte et afficher « Envoi non confirmé ». Actualiser relit seulement l’historique ; aucun nouvel envoi automatique ni réessai garanti sans doublon. Le service Messenger reste l’unique source d’historique.

## Interface et vérification

Sur mobile, prévoir le retour à la conversation sélectionnée dans la liste. Afficher uniquement les commandes disponibles dans Messenger. Distinguer demande, envoi, échec et confirmation autrement que par des coches. Après blocage, remplacer la saisie par « Historique en lecture seule ».

**Contrôle complémentaire · EF-09.2 · CA-09.2** — Après rupture d’amitié, conserver un fil accepté. Après blocage, vérifier la lecture seule des deux côtés. Une relance autorisée ne crée aucun doublon.

[Maquette de travail](../maquettes/parcours.html#messages) · [T-09.02](../taches/t-09-02-ouvrir-le-bon-historique-dans-la-conversation-selectionnee.md) · [CT-09.2](../qualite/cas-de-test/ct-09-messagerie.md#ct-09-2) · [E2E-12](../qualite/e2e/e2e-12.md)

## Parcours principaux

1. Le membre recherche un contact ou sélectionne une conversation existante, consulte l’historique puis envoie un message.

## États et cas limites

- À concevoir : aucune conversation, message en cours d’envoi ou en échec, conversation non accessible.
- Les icônes secondaires de la maquette ne valident pas à elles seules des appels, des pièces jointes ni des garanties de livraison.

## Critères d’acceptation

- [ ] **CA-09.1** — La colonne de droite montre uniquement la conversation sélectionnée.
- [ ] **CA-09.2** — Un compte non autorisé n’a pas accès à l’historique. Une tentative échouée n’apparaît pas comme envoyée.
- [ ] **CA-09.3** — Étant donné une même paire de comptes, quand un message est envoyé depuis NodeFriends puis un autre depuis Messenger, alors ils figurent dans le même fil dans les deux applications ; à vérifier en staging.

## Points à valider

- Maquette mobile détaillée, options de conversation, états de lecture et livraison, pièces jointes et appels.

## Références

- [Sommaire des spécifications](README.md)
- [Messagerie PC](../maquettes/NodeFriends-messagerie-pc-menu-pleine-hauteur.webp)
- [Complément : SPEC-27 — Messagerie, droits et envoi](spec-27-messagerie-droits-et-envoi.md)
- [Complément : SPEC-21 · Blocage et masquage](spec-21-blocage-et-masquage.md)
- [ADR-017 — Messagerie partagée et blocage](../adrs/adr-017-messagerie-partagee-et-blocage.md)