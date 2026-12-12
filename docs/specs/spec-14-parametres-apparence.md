# SPEC-14 — Paramètres : Apparence

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Adapter le confort visuel de l’interface.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-14.1** — La maquette montre trois thèmes : Clair, Sombre et Système ; la taille du texte, la densité du fil et la réduction des animations sont distinctes.
- **EF-14.2** — Une commande permet de rétablir les réglages par défaut.

## Interface et vérification

Prévisualiser la taille, le thème et la densité. Empiler libellés et champs sur petit écran et maintenir le focus après réinitialisation. Respecter la réduction du mouvement dans chaque vue.

**Contrôle complémentaire · EF-14.1 · CA-14.2** — Vérifier en clair et sombre, texte à 200 % puis largeur de 320 px CSS. Les commandes et le retour restent accessibles.

[Maquette de travail](../maquettes/parcours.html#apparence) · [T-14.02](../taches/t-14-02-integrer-taille-du-texte-densite-et-reduction-des-animations.md) · [CT-14.2](../qualite/cas-de-test/ct-14-parametres-apparence.md#ct-14-2) · [E2E-18](../qualite/e2e/e2e-18.md)

## Parcours principaux

1. Le membre sélectionne un thème, ajuste sa lecture et peut revenir aux réglages par défaut.

## États et cas limites

- Maquettes validées : [sombre](../maquettes/NodeFriends-parametres-apparence.webp), [clair PC](../maquettes/NodeFriends-apparence-claire-PC.webp) et [clair mobile](../maquettes/NodeFriends-apparence-claire-mobile.webp).
- Ne pas rendre une action illisible ou inaccessible lorsque la taille du texte augmente.

## Critères d’acceptation

- [x] **CA-14.1** — Changer la densité ne change pas le mode du Fil d’actualité.
- [x] **CA-14.2** — La préférence de réduction des animations n’empêche pas d’utiliser les contrôles.

## Arbitrages validés le 9 décembre 2026

- Sombre, Standard (100 %) et Confortable par défaut. Options supplémentaires : Grande (125 %), Très grande (150 %), Compacte.
- Clair, Sombre et Système ; lorsque Système est choisi, respecter le thème de l’appareil. Respecter sa préférence de réduction des animations, avec possibilité de forcer la réduction depuis NodeFriends.
- Préférences synchronisées par compte NodeFriends au prochain chargement de la page sur un autre appareil. Aucun changement de compte, de profil NodeWorld ou d’autoplay Shorts. Réinitialiser restaure seulement l’apparence.

## Références

- [Sommaire des spécifications](README.md)
- [Paramètres Apparence](../maquettes/NodeFriends-parametres-apparence.webp)
- [Complément : SPEC-32 — Accessibilité et états transversaux](spec-32-accessibilite-et-etats-transversaux.md)
- [ADR-022 · Apparence synchronisée](../adrs/adr-022-apparence-synchronisee.md)
