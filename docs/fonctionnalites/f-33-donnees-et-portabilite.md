# F-33 — Données personnelles et portabilité

- **Lot indicatif :** MVP : export avant fermeture et annulation pendant 30 jours
- **État :** Export raccordé et vérifié en local ; fermeture et annulation restent à implémenter.
- **Source de vérité :** [SPEC-33 · Données personnelles et portabilité](../specs/spec-33-donnees-et-portabilite.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre au membre de comprendre la portée et l’état de son export ainsi que les conséquences d’une suppression de compte, sans promettre des règles de conservation non arrêtées.

## Acteurs et contexte

- Membre agissant sur son propre compte ; propriétaire du compte et de la demande à vérifier selon le parcours à définir.
- NodeWorld VR gère le compte commun. L’export et la fermeture portent sur NodeFriends ; ils ne changent ni le compte NodeWorld VR ni l’historique partagé Messenger.

## Périmètre fonctionnel et niveau de validation

**Périmètre validé du ZIP.** Le téléchargement est réservé au titulaire. Il regroupe un JSON de ses données NodeFriends (publications, commentaires et réglages), les fichiers originaux de sa bibliothèque privée, ainsi que les messages Messenger envoyés et reçus qu’il peut encore consulter et leurs photos jointes toujours visibles. Les photos Messenger sont les fichiers conservés par Messenger, pas les originaux avant envoi. L’export ne modifie ni les messages ni leur état lu/non lu. Hors contenu de ses échanges visibles, le ZIP n’exporte pas de fiches de tiers ni de dossiers de modération.

**Messenger indisponible : règle validée.** Proposer explicitement un ZIP NodeFriends seul, avec un avertissement qui indique que les messages et photos Messenger n’y figurent pas. Une absence réelle de messages, un refus d’accès (ex. attente VR) et un échec en cours de récupération sont des états distincts. Aucune récupération de conversation par la route qui marque la dernière page comme lue, ni contournement de la liste d’attente.

- **EF-33.1** — **Confirmé.** Compte donne accès à l’export avant fermeture et au parcours de fermeture NodeFriends. La fermeture devient définitive après 30 jours sans annulation ; les écrans de confirmation n’ont pas été maquettés.
- **EF-33.2** — **Proposition MVP :** Avant une demande d’export, indiquer le périmètre prévu, le résultat attendu et l’état visible. Distinguer demande reçue, archive disponible et tentative échouée ; ne pas annoncer un téléchargement terminé avant sa disponibilité.
- **EF-33.3** — **Proposition MVP :** Limiter la remise de l’export au titulaire autorisé. Un lien partagé, un autre compte ou une demande devenue inaccessible ne doit pas donner accès à un export privé.
- **EF-33.4** — **Proposition MVP :** Avant de confirmer la suppression, distinguer suppression du compte, déconnexion et autre fermeture éventuelle ; préciser les conséquences et signaler les éléments dont le sort dépend d’une politique non arrêtée.
- **EF-33.5** — **Confirmé.** Fermer NodeFriends coupe son accès et retire profil, posts et commentaires de l’affichage, sans supprimer le compte NodeWorld VR ni l’historique partagé Messenger.
- **EF-33.6** — **Proposition après MVP :** Étudier la réutilisation des contenus exportés, par exemple un import ou une migration volontaire ; l’existence d’un export ne valide aucun format ni compatibilité externe.

> **Arbitrage produit validé.** Export des données NodeFriends avant fermeture. Dès fermeture, l’accès NodeFriends est coupé et profil, posts et commentaires retirés de l’affichage ; fenêtre de 30 jours pour annuler avant fermeture définitive. Compte NodeWorld VR et historique partagé Messenger inchangés. Retrait de l’affichage ne signifie pas effacement physique immédiat.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

Depuis **Paramètres → Compte → Télécharger mes données**, la préparation se poursuit en arrière-plan, même si le membre ferme la page. Le ZIP prêt est disponible **24 heures après sa préparation** dans un espace privé et la session du titulaire est vérifiée à chaque téléchargement. Le fichier expire puis est supprimé par la maintenance ; une indisponibilité du stockage est retentée, sans réactiver le lien.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-33.01](../taches/t-33-01-definir-le-contenu-des-donnees-restituees-et-leurs-destinataires.md) | Définir le contenu des données restituées et leurs destinataires | Cadrage fonctionnel |
| [T-33.02](../taches/t-33-02-raccorder-demande-disponibilite-telechargement-et-echec.md) | Raccorder demande, disponibilité, téléchargement et échec | Réalisation / intégration |
| [T-33.03](../taches/t-33-03-recetter-separation-des-comptes-et-devenir-des-demandes-apres-fermeture.md) | Recetter séparation des comptes et devenir des demandes après fermeture | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)

**Décisions liées :** [A-09](../taches/t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

- Bloqué par arbitrage : périmètre et format de l’export NodeFriends, données de tiers, délai et remise.
- Bloqué par arbitrage : mécanisme de l’annulation pendant les 30 jours, gouvernance de groupes, rétention, sauvegardes et effacement physique. Le compte NodeWorld VR et l’historique partagé Messenger ne sont pas concernés par la fermeture.

## Validation de la fonctionnalité

- [ ] **CA-33.1** — **Étant donné** que un membre ouvre Compte, **quand** il ne sélectionne aucun bouton, **alors** aucun export ni suppression n’est déclenché.
- [ ] **CA-33.2** — **Étant donné** que une demande est reçue mais l’archive n’est pas disponible, **quand** le membre vérifie son état, **alors** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- [ ] **CA-33.3** — **Étant donné** que A est titulaire d’une archive disponible, **quand** B tente d’utiliser son lien de récupération, **alors** B n’obtient ni le fichier ni son contenu.
- [ ] **CA-33.4** — **Étant donné** que l’écran de suppression est ouvert, **quand** le membre choisit Annuler, **alors** il retrouve le compte inchangé.
- [ ] **CA-33.5** — La fermeture retire profil, posts et commentaires et coupe l’accès immédiatement ; elle devient définitive après 30 jours sans annulation.
- [ ] **CA-33.6** — Quand une fermeture NodeFriends est réalisée, alors le compte NodeWorld VR et l’historique partagé Messenger sont inchangés.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)
