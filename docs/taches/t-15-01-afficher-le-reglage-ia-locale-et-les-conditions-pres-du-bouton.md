# T-15.01 — Afficher le réglage IA locale et les conditions près du bouton

- **Fonctionnalité :** [F-15 · Paramètres : Intelligence artificielle locale](../fonctionnalites/f-15-parametres-ia-locale.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Lot à arbitrer
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-15 · Paramètres : Intelligence artificielle locale](../specs/spec-15-parametres-ia-locale.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher le réglage IA locale et les conditions près du bouton.

## Périmètre et travail

- **EF-15.2** — Afficher « Télécharger le modèle » et, immédiatement dessous, l’accordéon « Conditions de compatibilité ». Fermé par défaut si compatible, ouvert par défaut sinon.
- **EF-15.4** — Les conditions distinguent appareil, navigateur, espace libre et connexion initiale selon la [documentation Chrome](https://developer.chrome.com/docs/ai/prompt-api#review_the_hardware_requirements). Les 22 Go documentés représentent de l’espace libre, pas la taille du téléchargement.

## Dépendances et décisions

- [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)
- [A-10 · Quel premier usage de l’IA locale ?](./t-00-10-faire-valider-a-10-quel-premier-usage-de-lia-locale.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-15.1** — En compatible, l’accordéon démarre fermé ; en indisponible, il démarre ouvert et le bouton n’est pas actionnable.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
