# T-32.03 — Vérifier les tâches essentielles sans geste exclusif ni couleur seule

- **Fonctionnalité :** [F-32 · Accessibilité et états transversaux](../fonctionnalites/f-32-accessibilite-et-etats-transversaux.md)
- **Type :** Recette
- **Lot indicatif :** Transverse dès la bêta
- **État :** Parcours essentiels automatisés vérifiés en local ; lecteur d’écran et appareils réels à vérifier
- **Références :** [SPEC-32 · Accessibilité et états transversaux](../specs/spec-32-accessibilite-et-etats-transversaux.md) · [Sommaire des tâches](README.md)

## Objectif

Vérifier les tâches essentielles sans geste exclusif ni couleur seule.

## Périmètre et travail

- **EF-32.1** — **Confirmé :** Les paramètres Apparence contiennent thème, taille du texte, densité du fil et réduction des animations. Le mode Shorts est immersif avec défilement vertical et sans navigation mobile persistante.
- **EF-32.2** — **Proposition MVP :** Rendre les actions principales atteignables avec le clavier et identifiables par un nom lisible par l’assistance ; l’onglet sélectionné, une erreur et un état non lu ne reposent pas exclusivement sur la couleur.
- **EF-32.3** — **Proposition MVP :** Pour changer l’ordre du média ou parcourir un carrousel, offrir une action équivalente à un geste précis, utilisable au clavier et sans glisser-déposer. Entrer dans Shorts n’enferme pas l’utilisateur dans le lecteur.
- **EF-32.4** — **Proposition MVP :** Distinguer chargement, état vide, erreur et accès restreint. Prévoir un retour ou un réessai lorsque l’action le permet, sans masquer l’échec par un faux succès.
- **EF-32.5** — **Proposition MVP :** Quand une erreur récupérable survient pendant une rédaction, garder le texte et les choix en cours dans le parcours si cela est possible et autorisé. Si une action efface des données, rendre la conséquence explicite avant validation.
- **EF-32.6** — **Proposition MVP :** Une augmentation de taille du texte ou une réduction des animations ne fait pas disparaître les commandes essentielles. Les médias et les contrôles ne doivent pas empêcher un retour ou la lecture du reste de l’écran.

## Dépendances et décisions

- [T-32.01 · Vérifier clavier, focus, libellés, taille et mouvement](./t-32-01-verifier-clavier-focus-libelles-taille-et-mouvement.md)
- [T-32.02 · Distinguer états vides, chargement, erreur et perte d’accès](./t-32-02-distinguer-etats-vides-chargement-erreur-et-perte-dacces.md)
- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-32.1** — **Étant donné** que le clavier est le seul moyen de navigation, **quand** le membre ouvre les onglets du fil, **alors** il sait lequel est sélectionné et peut passer à un autre.
- [x] **CA-32.2** — **Étant donné** que une publication contient trois images réordonnables, **quand** le membre ne peut pas glisser l’image du milieu, **alors** il peut la placer au premier rang avec une commande équivalente.
- [x] **CA-32.3** — **Étant donné** que Shorts occupe l’écran, **quand** le membre cherche à revenir au fil, **alors** il dispose d’une commande de sortie atteignable sans geste seul.
- [x] **CA-32.4** — **Étant donné** que le chargement échoue, **quand** la page finit de charger, **alors** une erreur est annoncée, pas un état « Aucun contenu ».
- [x] **CA-32.5** — **Étant donné** que une rédaction a échoué de façon récupérable, **quand** le membre réessaie sans quitter l’écran, **alors** il retrouve le texte et les choix qu’il venait de saisir.
- [x] **CA-32.6** — **Étant donné** que la taille du texte est augmentée dans Apparence, **quand** un membre ouvre le compositeur mobile, **alors** « Publier » et « Enregistrer le brouillon » restent identifiables et utilisables.

**Périmètre de la preuve.** Les cases sont couvertes en Chromium par les scénarios clavier, préférence d’apparence, Fil indisponible et reprise. Les vérifications physiques et avec technologies d’assistance de la recette restent à faire.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.

[Recette E2E-27](../qualite/e2e/e2e-27.md) · [Vitest](../../tests/media-alternatives.unit.test.ts) · [Playwright](../../tests/e2e-db/media-alternatives.spec.ts).
