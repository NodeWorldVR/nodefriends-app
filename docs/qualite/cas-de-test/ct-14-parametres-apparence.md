# CT-14 · Paramètres : Apparence

[Sommaire](README.md) · [Exigences](../exigences/ex-14-parametres-apparence.md) · [Critères de la spec](../../specs/spec-14-parametres-apparence.md#critères-dacceptation)

**État : recette locale partielle.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-14-1

- **Références :** CA-14.1 · EF-14.1.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Fil ouvert sur Galerie avec une session membre.
- **Action :** Modifier la densité dans Apparence, revenir au fil et relever l’onglet sélectionné.
- **Attendu :** Changer la densité ne change pas le mode du Fil d’actualité.
- **Résultat réel :** [E2E-17](../e2e/e2e-17.md), Chromium local et PostgreSQL jetable.

## CT-14-2

- **Variante d’interface** — Vérifier en clair et sombre, texte à 200 % puis largeur de 320 px CSS. Les commandes et le retour restent accessibles. [Détail](../../specs/spec-14-parametres-apparence.md#interface-et-vérification)

- **Références :** CA-14.2 · EF-14.1.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Préférence de réduction des animations disponible ; carrousel et fil accessibles.
- **Action :** Activer la préférence puis utiliser les onglets, les boutons et les contrôles du carrousel.
- **Attendu :** La préférence de réduction des animations n’empêche pas d’utiliser les contrôles.
- **Résultat réel :** [E2E-17](../e2e/e2e-17.md), Chromium local : réduction forcée et système, inclut les boutons du compositeur ; carrousel et appareils réels à vérifier.
