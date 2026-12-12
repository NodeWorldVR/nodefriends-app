# SPEC-33 — Données personnelles et portabilité

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Permettre au membre de comprendre la portée et l’état de son export ainsi que les conséquences d’une suppression de compte, sans promettre des règles de conservation non arrêtées.

## Acteurs et préconditions

- Membre agissant sur son propre compte ; propriétaire du compte et de la demande à vérifier selon le parcours à définir.
- Le compte commun reste géré par NodeWorld VR ; l’export et la fermeture décrits ici ne concernent que NodeFriends.

## Exigences fonctionnelles

- **EF-33.1** — **Confirmé.** Paramètres → Compte montre « Télécharger mes données » et « Fermer mon compte NodeFriends ». Le parcours à livrer doit distinguer fermeture confirmée, délai de 30 jours pour annuler et fermeture devenue définitive ; la maquette ne montre pas ces étapes.
- **EF-33.2** — **Confirmé.** Permettre au membre d’exporter ses données NodeFriends avant de fermer. Le format ZIP et le contenu sont arrêtés ci-dessous. La préparation se fait en arrière-plan ; le ZIP prêt est disponible 24 h.
- **EF-33.3** — **Proposition MVP :** Limiter la remise de l’export au titulaire autorisé. Un lien partagé, un autre compte ou une demande devenue inaccessible ne doit pas donner accès à un export privé.
- **EF-33.4** — **Confirmé.** Avant la confirmation, expliquer que la fermeture ne concerne que NodeFriends ; elle ne ferme pas le compte NodeWorld VR et ne supprime pas l’historique partagé Messenger.
- **EF-33.5** — **Confirmé.** Après confirmation, retirer de l’affichage profil, posts, commentaires et couper l’accès NodeFriends. L’annulation reste possible pendant 30 jours ; faute d’annulation dans ce délai, la fermeture devient définitive. Ne pas promettre un effacement physique à cette date.
- **EF-33.6** — **Proposition après MVP :** Étudier la réutilisation des contenus exportés, par exemple un import ou une migration volontaire ; l’existence d’un export ne valide aucun format ni compatibilité externe.

**Périmètre validé du ZIP.** Le téléchargement est réservé au titulaire. Il regroupe un JSON de ses données NodeFriends (publications, commentaires et réglages), les fichiers originaux de sa bibliothèque privée, ainsi que les messages Messenger envoyés et reçus qu’il peut encore consulter et leurs photos jointes toujours visibles. Les photos Messenger sont les fichiers conservés par Messenger, pas les originaux avant envoi. L’export ne modifie ni les messages ni leur état lu/non lu. Hors contenu de ses échanges visibles, le ZIP n’exporte pas de fiches de tiers ni de dossiers de modération.

**Messenger indisponible : règle validée.** Proposer explicitement un ZIP NodeFriends seul, avec un avertissement qui indique que les messages et photos Messenger n’y figurent pas. Une absence réelle de messages, un refus d’accès (ex. attente VR) et un échec en cours de récupération sont des états distincts. Aucune récupération de conversation par la route qui marque la dernière page comme lue, ni contournement de la liste d’attente.

Depuis **Paramètres → Compte → Télécharger mes données**, la préparation se poursuit en arrière-plan, même si le membre ferme la page. Le ZIP prêt est disponible **24 heures après sa préparation** dans un espace privé et la session du titulaire est vérifiée à chaque téléchargement. Le fichier expire puis est supprimé par la maintenance ; une indisponibilité du stockage est retentée, sans réactiver le lien.

## Archives demandées avant fermeture

Une archive demandée avant fermeture continue à se préparer. Le titulaire peut la récupérer après reconnexion, sans rouvrir le profil. Le délai reste de 24 h à partir du moment où le ZIP est prêt. L’écran de fermeture ne permet pas de lancer un nouvel export et l’avertissement demeure si Messenger n’a pas pu être inclus.

## Parcours principaux

1. Le membre ouvre « Compte » et peut demander l’export NodeFriends avant fermeture.
2. Il consulte les conséquences, confirme la fermeture ou abandonne la confirmation.
3. Si la fermeture est confirmée, l’espace social n’est plus accessible ; le titulaire peut annuler pendant 30 jours après reconnexion et confirmation explicite. En l’absence d’annulation, la fermeture devient définitive.


## États et cas limites

| Objet | État ou transition proposée | Observation |
| --- | --- | --- |
| Export | Demandé → Disponible | Un moyen de récupération est affiché au titulaire autorisé |
| Export | Demandé → Échec | Pas de lien présenté comme valide ; réessai si autorisé |
| Export | Disponible → Indisponible | Information neutre et aucun téléchargement |
| Fermeture | Écran ouvert → Annulée | Compte inchangé |
| Fermeture | Confirmée → Annulable pendant 30 jours | Accès NodeFriends coupé ; profil, posts, commentaires retirés de l’affichage |
| Fermeture | 30 jours écoulés sans annulation → Définitive | Pas de réouverture au titre du délai ; compte NodeWorld VR et historique Messenger inchangés |

## Critères d’acceptation

- [x] **CA-33.1** (EF-33.1) — **Étant donné** que un membre ouvre Compte, **quand** il ne sélectionne aucun bouton, **alors** aucun export ni suppression n’est déclenché.
- [x] **CA-33.2** (EF-33.2) — **Étant donné** que une demande est reçue mais l’archive n’est pas disponible, **quand** le membre vérifie son état, **alors** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- [x] **CA-33.3** (EF-33.3) — **Étant donné** que A est titulaire d’une archive disponible, **quand** B tente d’utiliser son lien de récupération, **alors** B n’obtient ni le fichier ni son contenu.
- [ ] **CA-33.4** (EF-33.4) — **Étant donné** que l’écran de suppression est ouvert, **quand** le membre choisit Annuler, **alors** il retrouve le compte inchangé.
- [ ] **CA-33.5** (EF-33.5) — **Étant donné** que la suppression du compte est confirmée comme réalisée, **quand** l’ancien titulaire tente de rouvrir son espace, **alors** le compte supprimé ne redevient pas accessible par simple navigation.
- [ ] **CA-33.6** — Étant donné une fermeture NodeFriends confirmée, quand le membre vérifie son compte NodeWorld VR et un fil Messenger déjà partagé, alors la fermeture n’a pas changé ce compte ni supprimé le fil.
- [ ] **CA-33.7** — Étant donné une fermeture confirmée depuis 29 jours, quand le titulaire consulte la possibilité de revenir sur sa décision, alors l’annulation est encore possible sans que le profil, les posts et les commentaires soient affichés pendant la fermeture.
- [ ] **CA-33.8** — Étant donné une fermeture dont le délai de 30 jours est écoulé sans annulation, quand le titulaire demande à revenir, alors la fermeture est définitive ; aucune conclusion n’est tirée sur l’effacement physique.

**Recette locale de l’export (hors fermeture).** ZIP ouvert et vérifié par lecteur indépendant, octets d’un original et d’une pièce jointe, propriétaire et tiers, reprise après fermeture de page, expiration et suppression, attente VR et échec tardif de Messenger. Le service Messenger est simulé ; les nouveaux chemins amont ne sont pas déployés.

## Points à valider

- Les mesures de disponibilité lors d’une panne serveur prolongée restent à recetter sur l’infrastructure réelle. Les délais de fermeture, de rétention des données et de sauvegarde sont distincts.
- Rétention, effacement physique et sauvegardes.


## Références

- [Sommaire des spécifications](README.md)
- [Paramètres de compte](spec-11-parametres-compte.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
- [Messagerie](spec-09-messagerie.md)
- [ADR-019 — Fermeture et bêta](../adrs/adr-019-fermeture-et-beta.md)
