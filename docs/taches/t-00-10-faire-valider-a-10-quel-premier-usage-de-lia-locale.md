# T-00.10 — Faire valider A-10 : Quel premier usage de l’IA locale

- **Type :** Décision
- **État :** Partiellement validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Quel premier usage de l’IA locale ?

## Périmètre validé

L’opt-in dans **Paramètres** active uniquement l’IA locale compatible (Prompt API) pour affiner la mise en avant dans Classique, Galerie et Shorts, sans mode distinct ni masquage ni repli cloud. Le fil reste chronologique au lancement.

## Suite et périmètre non décidé

Le moment exact d’apparition du réglage, les entrées et les réglages fins de recommandation ne sont pas fixés. Ne pas imposer de téléchargement ni de disponibilité du réglage au MVP.

## Vérification de clôture

- [x] Choix de Nicolas et périmètre documentés.
- [x] Points non validés explicitement distingués.
- [ ] Obtenir l’arbitrage restant sans présumer la réponse.

## Recette à préparer (pas exécutée)

- [ ] Dans le lot d’affinage, sans opt-in ou sur navigateur incompatible, les trois modes restent utilisables sans calcul d’IA ni repli cloud ; le réglage ne crée pas de quatrième mode.

[ADR-016](../adrs/adr-016-fil-et-recommandations.md)

## Fonctionnalités concernées

- [F-15 · Paramètres : Intelligence artificielle locale](../fonctionnalites/f-15-parametres-ia-locale.md)
- [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)
