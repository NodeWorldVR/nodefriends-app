# SPEC-32 — Accessibilité et états transversaux

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Maintenir des écrans lisibles et opérables selon le mode de navigation, la taille du texte et les erreurs rencontrées, sans exiger une interaction visuelle précise.

## Acteurs et préconditions

- Visiteur ou membre ; navigation clavier, tactile ou à l’aide d’une technologie d’assistance ; préférences de lecture ou d’animation modifiées.

## Exigences fonctionnelles

- **EF-32.1** — **Confirmé :** Les paramètres Apparence contiennent thème, taille du texte, densité du fil et réduction des animations. Le mode Shorts est immersif avec défilement vertical et sans navigation mobile persistante.
- **EF-32.2** — **Proposition MVP :** Rendre les actions principales atteignables avec le clavier et identifiables par un nom lisible par l’assistance ; l’onglet sélectionné, une erreur et un état non lu ne reposent pas exclusivement sur la couleur.
- **EF-32.3** — **Proposition MVP :** Pour changer l’ordre du média ou parcourir un carrousel, offrir une action équivalente à un geste précis, utilisable au clavier et sans glisser-déposer. Entrer dans Shorts n’enferme pas l’utilisateur dans le lecteur.
- **EF-32.4** — **Proposition MVP :** Distinguer chargement, état vide, erreur et accès restreint. Prévoir un retour ou un réessai lorsque l’action le permet, sans masquer l’échec par un faux succès.
- **EF-32.5** — **Proposition MVP :** Quand une erreur récupérable survient pendant une rédaction, garder le texte et les choix en cours dans le parcours si cela est possible et autorisé. Si une action efface des données, rendre la conséquence explicite avant validation.
- **EF-32.6** — **Proposition MVP :** Une augmentation de taille du texte ou une réduction des animations ne fait pas disparaître les commandes essentielles. Les médias et les contrôles ne doivent pas empêcher un retour ou la lecture du reste de l’écran.

## Interface et vérification

Cible de conception WCAG 2.2 AA. Viser un contraste de 4,5:1 pour le texte courant, 3:1 pour le grand texte et les composants essentiels. Vérifier les cibles de 24 × 24 px CSS ou les exceptions prévues, viser 44 × 44 sur mobile. Conserver un focus visible, non masqué et une alternative au glissement.

**Contrôle complémentaire · EF-32.2 · CA-32.1** — Contrôler au clavier et au lecteur d’écran les noms, l’ordre, la restitution du focus et les annonces. Distinguer chargement, absence de résultat, panne et perte de droit. Tester sur fonds très clairs et sombres.

[Maquette de travail](../maquettes/parcours.html#apparence) · [T-32.01](../taches/t-32-01-verifier-clavier-focus-libelles-taille-et-mouvement.md) · [CT-32.1](../qualite/cas-de-test/ct-32-accessibilite-et-etats-transversaux.md#ct-32-1) · [E2E-18](../qualite/e2e/e2e-18.md)

## Parcours principaux

1. Sur PC, le membre navigue au clavier du fil vers une publication, parcourt le carrousel puis revient au point de départ de manière intelligible.
2. Sur mobile, un membre utilise du texte plus grand et lit les commandes d’envoi sans qu’elles soient couvertes par la barre du bas.
3. Après un échec d’envoi, le membre comprend qu’aucun succès n’est confirmé et peut reprendre son texte ou annuler.

## États et cas limites

| État proposé | Ce que l’interface indique | Issue visible |
| --- | --- | --- |
| Chargement | Données en cours de récupération | Pas de message « Aucun résultat » prématuré |
| Vide | Aucun élément affichable dans la rubrique | Aide ou parcours suivant proposé |
| Erreur | Action non confirmée ou indisponible | Réessai si sûr ; retour sinon |
| Accès restreint | Objet non consultable | Retour neutre sans information protégée |
| Action terminée | Résultat effectivement confirmé | Nouveau contexte ou retour clair |

## Critères d’acceptation

- [x] **CA-32.1** (EF-32.2) — **Étant donné** que le clavier est le seul moyen de navigation, **quand** le membre ouvre les onglets du fil, **alors** il sait lequel est sélectionné et peut passer à un autre.
- [x] **CA-32.2** (EF-32.3) — **Étant donné** que une publication contient trois images réordonnables, **quand** le membre ne peut pas glisser l’image du milieu, **alors** il peut la placer au premier rang avec une commande équivalente.
- [x] **CA-32.3** (EF-32.3) — **Étant donné** que Shorts occupe l’écran, **quand** le membre cherche à revenir au fil, **alors** il dispose d’une commande de sortie atteignable sans geste seul.
- [ ] **CA-32.4** (EF-32.4) — **Étant donné** que le chargement échoue, **quand** la page finit de charger, **alors** une erreur est annoncée, pas un état « Aucun contenu ».
- [x] **CA-32.5** (EF-32.5) — **Étant donné** que une rédaction a échoué de façon récupérable, **quand** le membre réessaie sans quitter l’écran, **alors** il retrouve le texte et les choix qu’il venait de saisir.
- [x] **CA-32.6** (EF-32.6) — **Étant donné** que la taille du texte est augmentée dans Apparence, **quand** un membre ouvre le compositeur mobile, **alors** « Publier » et « Enregistrer le brouillon » restent identifiables et utilisables.

## Arbitrages validés le 9 décembre 2026

- **Cible :** WCAG 2.2 AA sur les parcours essentiels, sans déclaration de conformité globale.
- **Recette :** Chrome et Firefox sur ordinateur (clavier et lecteur d’écran), Chrome Android et Safari iPhone (tactile et texte agrandi). Parcours : accueil, connexion, navigation et recherche, publications et interactions, amis, groupes, messagerie et signalement. Distinguer les tests locaux, les émulations et les appareils réels.
- **Perte de session pendant la rédaction :** conserver la saisie non enregistrée en mémoire de l’onglet sans stockage sur l’appareil. Après reconnexion au même compte, proposer de reprendre sans envoi automatique. Si l’utilisateur revient avec un autre compte ou ferme l’onglet, ne pas restituer la saisie. Ce choix ne change pas les brouillons déjà enregistrés. La reprise couvre création et édition d’une publication, commentaires et réponses, Messenger et signalements. Pour un signalement Messenger, conserver le motif et la saisie, mais rétablir seulement les sélections encore autorisées et présenter un nouvel aperçu à confirmer.
- **Alternatives des médias :** texte alternatif par photo et transcription audio saisis dans l’éditeur ; sous-titres WebVTT (.vtt) importés pour les vidéos et Shorts. Alternatives facultatives, rappel avant publication et aucune génération automatique. Une piste par langue, jusqu’à cinq, activables dans le lecteur ; ces ajouts ne changent pas les originaux de la bibliothèque.

## Points à valider

- Les [réglages d’apparence](spec-14-parametres-apparence.md) sont synchronisés par compte ; vérification Chromium locale à 320 px en Très grande. Les textes ou visuels d’erreur non couverts et les scénarios hors connexion ne sont pas validés.
- [L’import des alternatives médias](../qualite/e2e/e2e-27.md) et [la reprise de saisie](../adrs/adr-023-reprise-de-redaction-apres-expiration.md) sont vérifiés en local.

## Références

- [Sommaire des spécifications](README.md)
- [Apparence](spec-14-parametres-apparence.md)
- [Navigation connectée](spec-02-navigation.md)
- [Créer une publication](spec-04-creation-publication.md)
- [WCAG 2.2 (W3C)](https://www.w3.org/TR/WCAG22/) · [Recette E2E-18](../qualite/e2e/e2e-18.md)
