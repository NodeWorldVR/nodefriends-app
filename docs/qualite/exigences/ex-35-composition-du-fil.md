# EX-35 · Composition du fil et cohérence des vues

[Sommaire](README.md) · [SPEC-35](../../specs/spec-35-composition-du-fil.md) · [Cas de test](../cas-de-test/ct-35-composition-du-fil.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-35.1 | Confirmé | Classique, Galerie et Shorts sont trois entrées du Fil d’actualité. Galerie est une mosaïque ; Shorts est un lecteur vertical plein écran. | [CT-35.1](../cas-de-test/ct-35-composition-du-fil.md#ct-35-1) |
| EF-35.2 | Confirmé | Les trois modes appliquent les mêmes droits et restrictions, sans élargir l’audience. L’éligibilité par format reste distincte de la sélection des sources. | [CT-35.4](../cas-de-test/ct-35-composition-du-fil.md#ct-35-4) |
| EF-35.3 | Confirmé pour la Galerie | Classique peut afficher un post texte seul. En Galerie, une seule tuile par publication admissible, représentant son premier média dans l’ordre choisi par l’auteur. Les Shorts restent dans leur onglet. | [CT-35.2](../cas-de-test/ct-35-composition-du-fil.md#ct-35-2), [CT-35.3](../cas-de-test/ct-35-composition-du-fil.md#ct-35-3) |
| EF-35.4 | Confirmé | Au lancement, le fil du plus récent au plus ancien contient les posts du membre, de ses amis et de ses groupes rejoints, selon ses droits. Les trois modes partagent ces sources. Un post Public hors réseau est lisible par lien sans être automatiquement injecté dans le fil. | [CT-35.6](../cas-de-test/ct-35-composition-du-fil.md#ct-35-6) |
| EF-35.5 | Confirmé | Après collecte de données suffisantes, prévoir une mise en avant selon les contenus déjà regardés et les centres d’intérêt. Aucun post précédemment éligible ne disparaît à cause de cette mise en avant. | [CT-35.7](../cas-de-test/ct-35-composition-du-fil.md#ct-35-7) |
| EF-35.6 | Confirmé | L’opt-in du réglage IA, lorsqu’il est disponible, affine localement cette même mise en avant dans Classique, Galerie et Shorts, sans mode distinct ni repli cloud. L’IA ne filtre pas les contenus, ne change pas les droits et n’est pas nécessaire au fil. | [CT-35.7](../cas-de-test/ct-35-composition-du-fil.md#ct-35-7) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-35-composition-du-fil.md#points-à-valider).
