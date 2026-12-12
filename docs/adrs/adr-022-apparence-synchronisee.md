# ADR-022 · Préférences d’apparence synchronisées

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-09

## Contexte

Les réglages d’interface doivent suivre le membre d’un appareil à l’autre sans modifier son profil NodeWorld ni les choix de lecture automatique des médias.

## Décision

NodeFriends garde les valeurs dans ses préférences PostgreSQL, rattachées à l’UUID du membre et rendues dans le document SSR. Aucun stockage navigateur ni réglage NodeWorld n’est requis. Les thèmes Clair, Sombre et Système sont disponibles ; Sombre, Standard (100 %), Confortable et le suivi de la préférence système de mouvement sont les valeurs par défaut. Grande (125 %) et Très grande (150 %) agrandissent le texte ; Compacte réduit les espacements du fil sans changer son mode. La réduction des animations peut être forcée, jamais désactivée contre la préférence de l’appareil.

Le sous-menu Paramètres n’a qu’une seule représentation visible : dans le rail PC, ou en haut de la page sur mobile. Réinitialiser ne touche pas les préférences de lecture, ni les notifications. Un autre appareil reprend les valeurs sauvegardées au prochain chargement authentifié ; aucun temps réel n’est promis.

## Diagramme

```mermaid
flowchart LR
  A["Membre authentifié"] --> F["Paramètres → Apparence"]
  F --> V{"Valeurs autorisées ?"}
  V -->|"Oui"| P["Préférences PostgreSQL du membre"]
  V -->|"Non"| E["Erreur sans écriture"]
  P --> S["SSR du compte sur chaque appareil"]
  S --> C["Thème, taille et densité"]
  S --> M["Mouvement : préférence de l’appareil ou réduction forcée"]
```

## Conséquences

- La préférence est enregistrée pour ce compte uniquement. Elle n’est pas appliquée au visiteur déconnecté.
- Le lecteur immersif Shorts garde son fond de lecture sombre. La préférence de mouvement ne change pas la lecture automatique.
- La première recette locale Chromium ne prouve pas une conformité globale ni le rendu des navigateurs et appareils encore à recetter.

## Références

- [SPEC-14 · Apparence](../specs/spec-14-parametres-apparence.md)
- [SPEC-32 · Accessibilité](../specs/spec-32-accessibilite-et-etats-transversaux.md)
- [CSS Color Module Level 5 : light-dark()](https://www.w3.org/TR/css-color-5/#light-dark)
