# SPEC-09 — Messagerie

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Retrouver une conversation et écrire un message.

## Acteurs et préconditions

- Membre connecté et autorisé à accéder à la conversation.

## Exigences fonctionnelles

- **EF-09.1** — Sur PC, liste des conversations avec recherche et aperçu, puis conversation sélectionnée avec historique et champ « Écrire un message… ».
- **EF-09.2** — Séparer le texte en cours de rédaction des messages envoyés. Respecter les restrictions de messagerie définies en Confidentialité.

## Parcours principaux

1. Le membre recherche un contact ou sélectionne une conversation existante, consulte l’historique puis envoie un message.

## États et cas limites

- À concevoir : aucune conversation, message en cours d’envoi ou en échec, conversation non accessible.
- Les icônes secondaires de la maquette ne valident pas à elles seules des appels, des pièces jointes ni des garanties de livraison.

## Critères d’acceptation

- [ ] **CA-09.1** — La colonne de droite montre uniquement la conversation sélectionnée.
- [ ] **CA-09.2** — Un compte non autorisé n’a pas accès à l’historique. Une tentative échouée n’apparaît pas comme envoyée.

## Points à valider

- Maquette mobile détaillée, options de conversation, états de lecture et livraison, pièces jointes et appels.

## Références

- [Sommaire des spécifications](README.md)
- [Messagerie PC](../maquettes/NodeFriends-messagerie-pc-menu-pleine-hauteur.webp)
- [Complément : SPEC-27 — Messagerie, droits et envoi](spec-27-messagerie-droits-et-envoi.md)
- [Complément : SPEC-21 · Blocage et masquage](spec-21-blocage-et-masquage.md)
