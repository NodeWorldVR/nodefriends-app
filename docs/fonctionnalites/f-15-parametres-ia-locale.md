# F-15 — Paramètres : Intelligence artificielle locale

- **Lot indicatif :** Après le lancement ; réglage disponible une fois l’affinage local prêt dans les trois modes
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-15 · Paramètres : Intelligence artificielle locale](../specs/spec-15-parametres-ia-locale.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Informer sur la disponibilité de l’IA locale et permettre le téléchargement du modèle sur demande.

## Acteurs et contexte

- Membre connecté ; navigateur et appareil évalués par la capacité disponible.

## Périmètre fonctionnel et niveau de validation

- **EF-15.1** — IA locale uniquement via l’API Prompt de Chrome, sans traitement de secours dans le cloud. Le reste de NodeFriends reste utilisable sans modèle.
- **EF-15.2** — Afficher « Télécharger le modèle » et, immédiatement dessous, l’accordéon « Conditions de compatibilité ». Fermé par défaut si compatible, ouvert par défaut sinon.
- **EF-15.3** — Sur navigateur/appareil indisponible, montrer une explication et désactiver le téléchargement. Aucun badge « Compatible » ou « Non compatible ».
- **EF-15.4** — Les conditions distinguent appareil, navigateur, espace libre et connexion initiale selon la [documentation Chrome](https://developer.chrome.com/docs/ai/prompt-api#review_the_hardware_requirements). Les 22 Go documentés représentent de l’espace libre, pas la taille du téléchargement.

> **Arbitrage produit validé.** Une fois l’affinage local prêt dans les trois modes, le réglage apparaît. Ensuite, l’opt-in depuis Paramètres l’active uniquement en local sur navigateur compatible pour affiner la mise en avant dans Classique, Galerie et Shorts. Aucun recours cloud, onglet dédié ni masquage de contenu ; fil chronologique au lancement.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-15.01](../taches/t-15-01-afficher-le-reglage-ia-locale-et-les-conditions-pres-du-bouton.md) | Afficher le réglage IA locale et les conditions près du bouton | Cadrage et réalisation |
| [T-15.02](../taches/t-15-02-reproduire-les-vues-compatible-et-indisponible-sans-badge.md) | Reproduire les vues compatible et indisponible sans badge | Réalisation / intégration |
| [T-15.03](../taches/t-15-03-recetter-lusage-du-reseau-lorsque-lia-est-inaccessible.md) | Recetter l’usage du réseau lorsque l’IA est inaccessible | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-41 · IA locale : disponibilité, choix et indisponibilité](f-41-ia-locale-cycle-et-garde-fous.md)

**Décisions liées :** [A-10](../taches/t-00-10-faire-valider-a-10-quel-premier-usage-de-lia-locale.md)

- Libellés des états intermédiaires ; entrées exactes d’affinage et scénarios de reprise.

## Validation de la fonctionnalité

- [ ] **CA-15.1** — En compatible, l’accordéon démarre fermé ; en indisponible, il démarre ouvert et le bouton n’est pas actionnable.
- [ ] **CA-15.2** — Aucun badge de compatibilité, aucun fallback IA distant, aucun téléchargement sans action du membre.

## Maquettes et références

- [Intelligence artificielle : compatible](../maquettes/NodeFriends-parametres-compatible-accordeon.webp)
- [Intelligence artificielle : indisponible](../maquettes/NodeFriends-parametres-non-compatible-final.webp)
- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)
