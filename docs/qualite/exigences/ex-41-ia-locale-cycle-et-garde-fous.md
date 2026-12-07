# EX-41 · IA locale : disponibilité, choix et indisponibilité

[Sommaire](README.md) · [SPEC-41](../../specs/spec-41-ia-locale-cycle-et-garde-fous.md) · [Cas de test](../cas-de-test/ct-41-ia-locale-cycle-et-garde-fous.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-41.1 | Confirmé | L’IA éventuelle fonctionne exclusivement en local via l’API Prompt de Chrome, sans bascule cloud. Le reste du réseau doit rester utilisable. | [CT-41.4](../cas-de-test/ct-41-ia-locale-cycle-et-garde-fous.md#ct-41-4) |
| EF-41.2 | Confirmé | « Conditions de compatibilité » se trouve sous « Télécharger le modèle », fermé par défaut si compatible, ouvert sinon ; aucun badge de compatibilité. | [CT-41.1](../cas-de-test/ct-41-ia-locale-cycle-et-garde-fous.md#ct-41-1), [CT-41.2](../cas-de-test/ct-41-ia-locale-cycle-et-garde-fous.md#ct-41-2) |
| EF-41.3 | Proposition MVP | Distinguer modèle à télécharger, préparation, modèle prêt et échec. La simple ouverture du réglage ne déclenche pas le téléchargement. | [CT-41.3](../cas-de-test/ct-41-ia-locale-cycle-et-garde-fous.md#ct-41-3), [CT-41.5](../cas-de-test/ct-41-ia-locale-cycle-et-garde-fous.md#ct-41-5) |
| EF-41.4 | Confirmé | Un opt-in dans Paramètres active un affinage local et optionnel de la mise en avant dans Classique, Galerie et Shorts sur un navigateur compatible. Pas de mode séparé, masquage, contournement des droits ni bascule cloud. Pas de réglage ni de téléchargement de modèle IA au lancement chronologique. Afficher « Intelligence artificielle » uniquement quand l’affinage local de la mise en avant est prêt dans Classique, Galerie et Shorts. | [CT-41.6](../cas-de-test/ct-41-ia-locale-cycle-et-garde-fous.md#ct-41-6), [CT-41.7](../cas-de-test/ct-41-ia-locale-cycle-et-garde-fous.md#ct-41-7) |

**Livraison :** absence du réglage au lancement, même sur un navigateur compatible. Le réglage n’apparaît que lorsque l’affinage local est prêt dans les trois modes du Fil d’actualité.

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-41-ia-locale-cycle-et-garde-fous.md#points-à-valider).
