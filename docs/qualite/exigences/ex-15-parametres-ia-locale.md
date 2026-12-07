# EX-15 · Paramètres : Intelligence artificielle locale

[Sommaire](README.md) · [SPEC-15](../../specs/spec-15-parametres-ia-locale.md) · [Cas de test](../cas-de-test/ct-15-parametres-ia-locale.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-15.1 | Référence de maquette / parcours | IA locale uniquement via l’API Prompt de Chrome, sans traitement de secours dans le cloud. Le reste de NodeFriends reste utilisable sans modèle. | [CT-15.2](../cas-de-test/ct-15-parametres-ia-locale.md#ct-15-2) |
| EF-15.2 | Référence de maquette / parcours | Afficher « Télécharger le modèle » et, immédiatement dessous, l’accordéon « Conditions de compatibilité ». Fermé par défaut si compatible, ouvert par défaut sinon. | [CT-15.1](../cas-de-test/ct-15-parametres-ia-locale.md#ct-15-1), [CT-15.2](../cas-de-test/ct-15-parametres-ia-locale.md#ct-15-2) |
| EF-15.3 | Référence de maquette / parcours | Sur navigateur/appareil indisponible, montrer une explication et désactiver le téléchargement. Aucun badge « Compatible » ou « Non compatible ». | [CT-15.1](../cas-de-test/ct-15-parametres-ia-locale.md#ct-15-1), [CT-15.2](../cas-de-test/ct-15-parametres-ia-locale.md#ct-15-2) |
| EF-15.4 | Référence de maquette / parcours | Les conditions distinguent appareil, navigateur, espace libre et connexion initiale selon la [documentation Chrome](https://developer.chrome.com/docs/ai/prompt-api#review_the_hardware_requirements). Les 22 Go documentés représentent de l’espace libre, pas la taille du téléchargement. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-15.5 | Confirmé | Lorsque la fonction est livrée, un opt-in dans Paramètres active seulement l’affinage local de la mise en avant dans Classique, Galerie et Shorts. Cela ne crée aucun mode dédié et ne retire aucun contenu autrement éligible. Pas de réglage ni de téléchargement de modèle IA au lancement chronologique. Afficher « Intelligence artificielle » uniquement quand l’affinage local de la mise en avant est prêt dans Classique, Galerie et Shorts. | [CT-15.3](../cas-de-test/ct-15-parametres-ia-locale.md#ct-15-3) |

**Livraison :** absence du réglage au lancement, même sur un navigateur compatible. Le réglage n’apparaît que lorsque l’affinage local est prêt dans les trois modes du Fil d’actualité.

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-15-parametres-ia-locale.md#points-à-valider).
