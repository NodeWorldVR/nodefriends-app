# SPEC-14 — Paramètres : Apparence

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Adapter le confort visuel de l’interface.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-14.1** — La maquette montre trois thèmes : Clair, Sombre et Système ; la taille du texte, la densité du fil et la réduction des animations sont distinctes.
- **EF-14.2** — Une commande permet de rétablir les réglages par défaut.

## Parcours principaux

1. Le membre sélectionne un thème, ajuste sa lecture et peut revenir aux réglages par défaut.

## États et cas limites

- Les maquettes validées sont en mode sombre. Les versions claires ne sont pas une référence graphique validée.
- Ne pas rendre une action illisible ou inaccessible lorsque la taille du texte augmente.

## Critères d’acceptation

- [ ] **CA-14.1** — Changer la densité ne change pas le mode du Fil d’actualité.
- [ ] **CA-14.2** — La préférence de réduction des animations n’empêche pas d’utiliser les contrôles.

## Points à valider

- Valeurs initiales, options de taille et de densité, portée de synchronisation des préférences.

## Références

- [Sommaire des spécifications](README.md)
- [Paramètres Apparence](../maquettes/NodeFriends-parametres-apparence.webp)
- [Complément : SPEC-32 — Accessibilité et états transversaux](spec-32-accessibilite-et-etats-transversaux.md)
