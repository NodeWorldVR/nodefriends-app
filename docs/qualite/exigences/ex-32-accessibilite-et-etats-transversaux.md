# EX-32 · Accessibilité et états transversaux

[Sommaire](README.md) · [SPEC-32](../../specs/spec-32-accessibilite-et-etats-transversaux.md) · [Cas de test](../cas-de-test/ct-32-accessibilite-et-etats-transversaux.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-32.1 | Confirmé | Les paramètres Apparence contiennent thème, taille du texte, densité du fil et réduction des animations. Le mode Shorts est immersif avec défilement vertical et sans navigation mobile persistante. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-32.2 | Proposition MVP | Rendre les actions principales atteignables avec le clavier et identifiables par un nom lisible par l’assistance ; l’onglet sélectionné, une erreur et un état non lu ne reposent pas exclusivement sur la couleur. | [CT-32.1](../cas-de-test/ct-32-accessibilite-et-etats-transversaux.md#ct-32-1) |
| EF-32.3 | Proposition MVP | Pour changer l’ordre du média ou parcourir un carrousel, offrir une action équivalente à un geste précis, utilisable au clavier et sans glisser-déposer. Entrer dans Shorts n’enferme pas l’utilisateur dans le lecteur. | [CT-32.2](../cas-de-test/ct-32-accessibilite-et-etats-transversaux.md#ct-32-2), [CT-32.3](../cas-de-test/ct-32-accessibilite-et-etats-transversaux.md#ct-32-3) |
| EF-32.4 | Proposition MVP | Distinguer chargement, état vide, erreur et accès restreint. Prévoir un retour ou un réessai lorsque l’action le permet, sans masquer l’échec par un faux succès. | [CT-32.4](../cas-de-test/ct-32-accessibilite-et-etats-transversaux.md#ct-32-4) |
| EF-32.5 | Proposition MVP | Quand une erreur récupérable survient pendant une rédaction, garder le texte et les choix en cours dans le parcours si cela est possible et autorisé. Si une action efface des données, rendre la conséquence explicite avant validation. | [CT-32.5](../cas-de-test/ct-32-accessibilite-et-etats-transversaux.md#ct-32-5) |
| EF-32.6 | Proposition MVP | Une augmentation de taille du texte ou une réduction des animations ne fait pas disparaître les commandes essentielles. Les médias et les contrôles ne doivent pas empêcher un retour ou la lecture du reste de l’écran. | [CT-32.6](../cas-de-test/ct-32-accessibilite-et-etats-transversaux.md#ct-32-6) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-32-accessibilite-et-etats-transversaux.md#points-à-valider).

Cible et matrice de recette confirmées dans [SPEC-32](../../specs/spec-32-accessibilite-et-etats-transversaux.md#arbitrages-validés-le-9-décembre-2026). Preuves partielles et contrôles restant à faire : [E2E-18](../e2e/e2e-18.md).
