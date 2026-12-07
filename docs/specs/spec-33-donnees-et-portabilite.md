# SPEC-33 — Données personnelles et portabilité

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Permettre au membre de comprendre la portée et l’état de son export ainsi que les conséquences d’une suppression de compte, sans promettre des règles de conservation non arrêtées.

## Acteurs et préconditions

- Membre agissant sur son propre compte ; propriétaire du compte et de la demande à vérifier selon le parcours à définir.
- Le compte commun reste géré par NodeWorld VR ; l’export et la fermeture décrits ici ne concernent que NodeFriends.

## Exigences fonctionnelles

- **EF-33.1** — **Confirmé.** Paramètres → Compte montre « Télécharger mes données » et « Supprimer le compte ». Le parcours à livrer doit distinguer fermeture confirmée, délai de 30 jours pour annuler et fermeture devenue définitive ; la maquette ne montre pas ces étapes.
- **EF-33.2** — **Confirmé.** Permettre au membre d’exporter ses données NodeFriends avant de fermer. États de préparation, format et contenu de l’export ne sont pas validés.
- **EF-33.3** — **Proposition MVP :** Limiter la remise de l’export au titulaire autorisé. Un lien partagé, un autre compte ou une demande devenue inaccessible ne doit pas donner accès à un export privé.
- **EF-33.4** — **Confirmé.** Avant la confirmation, expliquer que la fermeture ne concerne que NodeFriends ; elle ne ferme pas le compte NodeWorld VR et ne supprime pas l’historique partagé Messenger.
- **EF-33.5** — **Confirmé.** Après confirmation, retirer de l’affichage profil, posts, commentaires et couper l’accès NodeFriends. L’annulation reste possible pendant 30 jours ; faute d’annulation dans ce délai, la fermeture devient définitive. Ne pas promettre un effacement physique à cette date.
- **EF-33.6** — **Proposition après MVP :** Étudier la réutilisation des contenus exportés, par exemple un import ou une migration volontaire ; l’existence d’un export ne valide aucun format ni compatibilité externe.

## Parcours principaux

1. Le membre ouvre « Compte » et peut demander l’export NodeFriends avant fermeture.
2. Il consulte les conséquences, confirme la fermeture ou abandonne la confirmation.
3. Si la fermeture est confirmée, l’espace social n’est plus accessible ; un parcours d’annulation distinct reste disponible pendant 30 jours, à préciser. En l’absence d’annulation, la fermeture devient définitive.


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

- [ ] **CA-33.1** (EF-33.1) — **Étant donné** que un membre ouvre Compte, **quand** il ne sélectionne aucun bouton, **alors** aucun export ni suppression n’est déclenché.
- [ ] **CA-33.2** (EF-33.2) — **Étant donné** que une demande est reçue mais l’archive n’est pas disponible, **quand** le membre vérifie son état, **alors** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- [ ] **CA-33.3** (EF-33.3) — **Étant donné** que A est titulaire d’une archive disponible, **quand** B tente d’utiliser son lien de récupération, **alors** B n’obtient ni le fichier ni son contenu.
- [ ] **CA-33.4** (EF-33.4) — **Étant donné** que l’écran de suppression est ouvert, **quand** le membre choisit Annuler, **alors** il retrouve le compte inchangé.
- [ ] **CA-33.5** (EF-33.5) — **Étant donné** que la suppression du compte est confirmée comme réalisée, **quand** l’ancien titulaire tente de rouvrir son espace, **alors** le compte supprimé ne redevient pas accessible par simple navigation.
- [ ] **CA-33.6** — Étant donné une fermeture NodeFriends confirmée, quand le membre vérifie son compte NodeWorld VR et un fil Messenger déjà partagé, alors la fermeture n’a pas changé ce compte ni supprimé le fil.
- [ ] **CA-33.7** — Étant donné une fermeture confirmée depuis 29 jours, quand le titulaire consulte la possibilité de revenir sur sa décision, alors l’annulation est encore possible sans que le profil, les posts et les commentaires soient affichés pendant la fermeture.
- [ ] **CA-33.8** — Étant donné une fermeture dont le délai de 30 jours est écoulé sans annulation, quand le titulaire demande à revenir, alors la fermeture est définitive ; aucune conclusion n’est tirée sur l’effacement physique.

## Points à valider

- Données exportées, protection des données de tiers, format, délai, durée d’accès et contenu précis de l’archive.
- Mécanisme d’annulation, restitution après annulation, gestion des rôles de groupe, rétention, effacement physique et sauvegardes.


## Références

- [Sommaire des spécifications](README.md)
- [Paramètres de compte](spec-11-parametres-compte.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
- [Messagerie](spec-09-messagerie.md)
- [ADR-019 — Fermeture et bêta](../adrs/adr-019-fermeture-et-beta.md)
