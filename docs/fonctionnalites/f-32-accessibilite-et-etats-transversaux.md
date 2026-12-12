# F-32 — Accessibilité et états transversaux

- **Lot indicatif :** Transverse dès la bêta
- **État :** Première passe de navigation clavier et commandes vérifiée localement. Pas de déclaration de conformité.
- **Source de vérité :** [SPEC-32 · Accessibilité et états transversaux](../specs/spec-32-accessibilite-et-etats-transversaux.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Maintenir des écrans lisibles et opérables selon le mode de navigation, la taille du texte et les erreurs rencontrées, sans exiger une interaction visuelle précise.

## Acteurs et contexte

- Visiteur ou membre ; navigation clavier, tactile ou à l’aide d’une technologie d’assistance ; préférences de lecture ou d’animation modifiées.

## Périmètre fonctionnel et niveau de validation

- **EF-32.1** — **Confirmé :** Les paramètres Apparence contiennent thème, taille du texte, densité du fil et réduction des animations. Le mode Shorts est immersif avec défilement vertical et sans navigation mobile persistante.
- **EF-32.2** — **Proposition MVP :** Rendre les actions principales atteignables avec le clavier et identifiables par un nom lisible par l’assistance ; l’onglet sélectionné, une erreur et un état non lu ne reposent pas exclusivement sur la couleur.
- **EF-32.3** — **Proposition MVP :** Pour changer l’ordre du média ou parcourir un carrousel, offrir une action équivalente à un geste précis, utilisable au clavier et sans glisser-déposer. Entrer dans Shorts n’enferme pas l’utilisateur dans le lecteur.
- **EF-32.4** — **Proposition MVP :** Distinguer chargement, état vide, erreur et accès restreint. Prévoir un retour ou un réessai lorsque l’action le permet, sans masquer l’échec par un faux succès.
- **EF-32.5** — **Proposition MVP :** Quand une erreur récupérable survient pendant une rédaction, garder le texte et les choix en cours dans le parcours si cela est possible et autorisé. Si une action efface des données, rendre la conséquence explicite avant validation.
- **EF-32.6** — **Proposition MVP :** Une augmentation de taille du texte ou une réduction des animations ne fait pas disparaître les commandes essentielles. Les médias et les contrôles ne doivent pas empêcher un retour ou la lecture du reste de l’écran.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-32.01](../taches/t-32-01-verifier-clavier-focus-libelles-taille-et-mouvement.md) | Vérifier clavier, focus, libellés, taille et mouvement | Recette |
| [T-32.02](../taches/t-32-02-distinguer-etats-vides-chargement-erreur-et-perte-dacces.md) | Distinguer états vides, chargement, erreur et perte d’accès | Réalisation / intégration |
| [T-32.03](../taches/t-32-03-verifier-les-taches-essentielles-sans-geste-exclusif-ni-couleur-seule.md) | Vérifier les tâches essentielles sans geste exclusif ni couleur seule | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-02 · Navigation connectée](f-02-navigation.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Bloqué par arbitrage : cibles d’accessibilité à tester, navigateurs/dispositifs, comportement des formulaires à la perte de session, modalités pour métadonnées et alternatives des médias.
- Les textes précis, visuels des états vides et scénarios hors connexion ne sont pas validés.

## Validation de la fonctionnalité

- [ ] **CA-32.1** — **Étant donné** que le clavier est le seul moyen de navigation, **quand** le membre ouvre les onglets du fil, **alors** il sait lequel est sélectionné et peut passer à un autre.
- [ ] **CA-32.2** — **Étant donné** que une publication contient trois images réordonnables, **quand** le membre ne peut pas glisser l’image du milieu, **alors** il peut la placer au premier rang avec une commande équivalente.
- [ ] **CA-32.3** — **Étant donné** que Shorts occupe l’écran, **quand** le membre cherche à revenir au fil, **alors** il dispose d’une commande de sortie atteignable sans geste seul.
- [ ] **CA-32.4** — **Étant donné** que le chargement échoue, **quand** la page finit de charger, **alors** une erreur est annoncée, pas un état « Aucun contenu ».
- [ ] **CA-32.5** — **Étant donné** que une rédaction a échoué de façon récupérable, **quand** le membre réessaie sans quitter l’écran, **alors** il retrouve le texte et les choix qu’il venait de saisir.
- [ ] **CA-32.6** — **Étant donné** que la taille du texte est augmentée dans Apparence, **quand** un membre ouvre le compositeur mobile, **alors** « Publier » et « Enregistrer le brouillon » restent identifiables et utilisables.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)

Cible WCAG 2.2 AA et décisions : [SPEC-32](../specs/spec-32-accessibilite-et-etats-transversaux.md#arbitrages-validés-le-9-décembre-2026).
