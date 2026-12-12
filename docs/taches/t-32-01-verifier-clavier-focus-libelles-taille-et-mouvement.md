# T-32.01 — Vérifier clavier, focus, libellés, taille et mouvement

- **Fonctionnalité :** [F-32 · Accessibilité et états transversaux](../fonctionnalites/f-32-accessibilite-et-etats-transversaux.md)
- **Type :** Recette
- **Lot indicatif :** Transverse dès la bêta
- **État :** Navigation et rédaction vérifiées localement ; appareils et lecteurs d’écran réels non testés
- **Références :** [SPEC-32 · Accessibilité et états transversaux](../specs/spec-32-accessibilite-et-etats-transversaux.md) · [Sommaire des tâches](README.md)

## Objectif

Vérifier clavier, focus, libellés, taille et mouvement.

## Périmètre et travail

- [Interface et vérification · EF-32.2 · CA-32.1](../specs/spec-32-accessibilite-et-etats-transversaux.md#interface-et-vérification)

- **EF-32.1** — **Confirmé :** Les paramètres Apparence contiennent thème, taille du texte, densité du fil et réduction des animations. Le mode Shorts est immersif avec défilement vertical et sans navigation mobile persistante.
- **EF-32.2** — **Proposition MVP :** Rendre les actions principales atteignables avec le clavier et identifiables par un nom lisible par l’assistance ; l’onglet sélectionné, une erreur et un état non lu ne reposent pas exclusivement sur la couleur.
- **EF-32.5** — **Proposition MVP :** Quand une erreur récupérable survient pendant une rédaction, garder le texte et les choix en cours dans le parcours si cela est possible et autorisé. Si une action efface des données, rendre la conséquence explicite avant validation.

## Dépendances et décisions

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-32.1** — **Étant donné** que le clavier est le seul moyen de navigation, **quand** le membre ouvre les onglets du fil, **alors** il sait lequel est sélectionné et peut passer à un autre.
- [x] **CA-32.2** — **Étant donné** que une publication contient trois images réordonnables, **quand** le membre ne peut pas glisser l’image du milieu, **alors** il peut la placer au premier rang avec une commande équivalente.
- [x] **CA-32.5** — **Étant donné** que une rédaction a échoué de façon récupérable, **quand** le membre réessaie sans quitter l’écran, **alors** il retrouve le texte et les choix qu’il venait de saisir.

**Périmètre de la preuve.** Focus clavier, contraste d’une commande, demande de mouvement réduit, texte agrandi dans le compositeur, ordre des médias et reprise de saisie sont vérifiés en Chromium local. Cela ne vaut pas validation WCAG 2.2 AA.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.

Voir [la recette E2E-18](../qualite/e2e/e2e-18.md) pour les limites de la passe locale.
