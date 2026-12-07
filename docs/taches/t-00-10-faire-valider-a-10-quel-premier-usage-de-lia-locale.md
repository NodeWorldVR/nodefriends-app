# T-00.10 — Faire valider A-10 : Quel premier usage de l’IA locale

- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Quel premier usage de l’IA locale ?

## Périmètre validé

L’opt-in dans **Paramètres** active uniquement l’IA locale compatible (Prompt API) pour affiner la mise en avant dans Classique, Galerie et Shorts, sans mode distinct ni masquage ni repli cloud. Le fil reste chronologique au lancement.

Pas de réglage ni de téléchargement de modèle IA au lancement chronologique. Afficher « Intelligence artificielle » uniquement quand l’affinage local de la mise en avant est prêt dans Classique, Galerie et Shorts.

## Suite et périmètre non décidé

Les entrées et les réglages fins de recommandation restent ouverts. La condition d’apparition du réglage est fonctionnelle et ne fixe pas de date de livraison.

## Vérification de clôture

- [x] Choix de Nicolas et périmètre documentés.
- [x] Points non validés explicitement distingués.

## Recette à préparer (pas exécutée)

- [ ] Dans le lot d’affinage, sans opt-in ou sur navigateur incompatible, les trois modes restent utilisables sans calcul d’IA ni repli cloud ; le réglage ne crée pas de quatrième mode.

- [ ] Au lancement, « Intelligence artificielle » n’apparaît pas dans Paramètres et aucun téléchargement de modèle n’est proposé. Le réglage n’apparaît que lorsque l’affinage local est prêt dans les trois modes.

[ADR-016](../adrs/adr-016-fil-et-recommandations.md)

## Fonctionnalités concernées

- [F-15 · Paramètres : Intelligence artificielle locale](../fonctionnalites/f-15-parametres-ia-locale.md)
- [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)
