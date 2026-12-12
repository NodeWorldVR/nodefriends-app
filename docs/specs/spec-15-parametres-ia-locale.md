# SPEC-15 — Paramètres : Intelligence artificielle locale

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Informer sur la disponibilité de l’IA locale et permettre le téléchargement du modèle sur demande.

## Acteurs et préconditions

- Membre connecté ; navigateur et appareil évalués par la capacité disponible.

## Exigences fonctionnelles

- **EF-15.1** — IA locale uniquement via l’API Prompt de Chrome, sans traitement de secours dans le cloud. Le reste de NodeFriends reste utilisable sans modèle.
- **EF-15.2** — Afficher « Télécharger le modèle » et, immédiatement dessous, l’accordéon « Conditions de compatibilité ». Fermé par défaut si compatible, ouvert par défaut sinon.
- **EF-15.3** — Sur navigateur/appareil indisponible, montrer une explication et désactiver le téléchargement. Aucun badge « Compatible » ou « Non compatible ».
- **EF-15.4** — Les conditions distinguent appareil, navigateur, espace libre et connexion initiale selon la [documentation Chrome](https://developer.chrome.com/docs/ai/prompt-api#review_the_hardware_requirements). Les 22 Go documentés représentent de l’espace libre, pas la taille du téléchargement.
- **EF-15.5** — **Confirmé.** Lorsque la fonction est livrée, un opt-in dans Paramètres active seulement l’affinage local de la mise en avant dans Classique, Galerie et Shorts. Cela ne crée aucun mode dédié et ne retire aucun contenu autrement éligible. Pas de réglage ni de téléchargement de modèle IA au lancement chronologique. Afficher « Intelligence artificielle » uniquement quand l’affinage local de la mise en avant est prêt dans Classique, Galerie et Shorts.

## Interface et vérification

Après le MVP seulement, expliquer avant téléchargement l’effet sur le classement et la consommation connue. Distinguer téléchargement, préparation et activation. En cas d’indisponibilité, associer « Ce navigateur ne permet pas l’affinage local. Ton fil reste disponible. » au bouton désactivé.

**Contrôle complémentaire · EF-15.3 · CA-15.1** — Au lancement, vérifier l’absence de la rubrique dans les quatre écrans de réglages. Après livraison, interrompre la préparation et continuer sans IA ni transfert distant.

[Maquette de travail](../maquettes/parcours.html#ia) · [T-15.02](../taches/t-15-02-reproduire-les-vues-compatible-et-indisponible-sans-badge.md) · [CT-15.1](../qualite/cas-de-test/ct-15-parametres-ia-locale.md#ct-15-1) · [E2E-22](../qualite/e2e/e2e-22.md)

## Parcours principaux

1. Le membre ouvre Paramètres puis Intelligence artificielle. S’il peut télécharger, il décide de lancer l’action ; sinon il lit les contraintes dans l’accordéon déjà ouvert.
2. La première ouverture ne déclenche pas automatiquement un téléchargement.

## États et cas limites

- Références validées : compatible et indisponible. Téléchargement en cours, modèle prêt et échec sont des états à détailler ; pas de nouveau visuel validé pour ces états.
- Ne pas supposer qu’un simple numéro de version garantit la disponibilité sur l’appareil.

## Critères d’acceptation

- [ ] **CA-15.1** — En compatible, l’accordéon démarre fermé ; en indisponible, il démarre ouvert et le bouton n’est pas actionnable.
- [ ] **CA-15.2** — Aucun badge de compatibilité, aucun fallback IA distant, aucun téléchargement sans action du membre.

- [ ] **CA-15.3 (EF-15.5)** — Au lancement, « Intelligence artificielle » n’apparaît pas dans Paramètres et aucun téléchargement de modèle n’est proposé. Le réglage n’apparaît que lorsque l’affinage local est prêt dans les trois modes.

## Points à valider

- Données utilisées par l’affinage, libellés des états intermédiaires et scénarios de reprise.


## Références

- [Sommaire des spécifications](README.md)
- [Intelligence artificielle : compatible](../maquettes/NodeFriends-parametres-compatible-accordeon.webp)
- [Intelligence artificielle : indisponible](../maquettes/NodeFriends-parametres-non-compatible-final.webp)
- [Décision associée](../adrs/adr-008-ia-locale-prompt-api.md)
- [Complément : SPEC-41 — IA locale : disponibilité, choix et indisponibilité](spec-41-ia-locale-cycle-et-garde-fous.md)
- [ADR-016 — Fil et recommandations](../adrs/adr-016-fil-et-recommandations.md)
