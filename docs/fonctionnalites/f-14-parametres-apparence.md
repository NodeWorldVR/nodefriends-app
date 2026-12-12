# F-14 — Paramètres : Apparence

- **Lot indicatif :** MVP public proposé
- **État :** Raccordé et vérifié en Chromium local ; recette sur appareils réels restante.
- **Source de vérité :** [SPEC-14 · Paramètres : Apparence](../specs/spec-14-parametres-apparence.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Adapter le confort visuel de l’interface.

## Acteurs et contexte

- Membre connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-14.1** — La maquette montre trois thèmes : Clair, Sombre et Système ; la taille du texte, la densité du fil et la réduction des animations sont distinctes.
- **EF-14.2** — Une commande permet de rétablir les réglages par défaut.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-14.01](../taches/t-14-01-integrer-les-choix-de-theme-clair-sombre-et-systeme.md) | Intégrer les choix de thème clair, sombre et système | Cadrage et réalisation |
| [T-14.02](../taches/t-14-02-integrer-taille-du-texte-densite-et-reduction-des-animations.md) | Intégrer taille du texte, densité et réduction des animations | Réalisation / intégration |
| [T-14.03](../taches/t-14-03-preparer-la-reinitialisation-des-preferences-validees.md) | Préparer la réinitialisation des préférences validées | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-02 · Navigation connectée](f-02-navigation.md)
- [F-32 · Accessibilité et états transversaux](f-32-accessibilite-et-etats-transversaux.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Valeurs initiales, options de taille et de densité, portée de synchronisation des préférences.

## Validation de la fonctionnalité

- [ ] **CA-14.1** — Changer la densité ne change pas le mode du Fil d’actualité.
- [ ] **CA-14.2** — La préférence de réduction des animations n’empêche pas d’utiliser les contrôles.

## Maquettes et références

- [Paramètres Apparence](../maquettes/NodeFriends-parametres-apparence.webp)

Réglages et synchronisation validés : [ADR-022](../adrs/adr-022-apparence-synchronisee.md).
