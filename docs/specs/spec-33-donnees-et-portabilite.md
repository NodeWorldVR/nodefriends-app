# SPEC-33 — Données personnelles et portabilité

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Permettre au membre de comprendre la portée et l’état de son export ainsi que les conséquences d’une suppression de compte, sans promettre des règles de conservation non arrêtées.

## Acteurs et préconditions

- Membre agissant sur son propre compte ; propriétaire du compte et de la demande à vérifier selon le parcours à définir.
- Le partage ou non des comptes avec NodeWorld VR n’est pas décidé ; ne présumer d’aucun effet sur un autre service.

## Exigences fonctionnelles

- **EF-33.1** — **Confirmé :** Paramètres → Compte montre « Télécharger mes données » et « Supprimer le compte » ; la suppression est présentée comme définitive. Les étapes après ces points d’entrée n’ont pas été maquettées.
- **EF-33.2** — **Proposition MVP :** Avant une demande d’export, indiquer le périmètre prévu, le résultat attendu et l’état visible. Distinguer demande reçue, archive disponible et tentative échouée ; ne pas annoncer un téléchargement terminé avant sa disponibilité.
- **EF-33.3** — **Proposition MVP :** Limiter la remise de l’export au titulaire autorisé. Un lien partagé, un autre compte ou une demande devenue inaccessible ne doit pas donner accès à un export privé.
- **EF-33.4** — **Proposition MVP :** Avant de confirmer la suppression, distinguer suppression du compte, déconnexion et autre fermeture éventuelle ; préciser les conséquences et signaler les éléments dont le sort dépend d’une politique non arrêtée.
- **EF-33.5** — **Proposition MVP :** Après suppression confirmée, ne plus offrir l’accès au compte supprimé. L’historique des conversations, le contenu de tiers, les groupes et leurs responsabilités obéissent à une règle distincte à préciser avant lancement ; ne pas promettre l’effacement universel.
- **EF-33.6** — **Proposition après MVP :** Étudier la réutilisation des contenus exportés, par exemple un import ou une migration volontaire ; l’existence d’un export ne valide aucun format ni compatibilité externe.

## Parcours principaux

1. Dans Compte, la personne demande ses données et consulte l’état de la demande avant de récupérer l’archive lorsque le droit d’accès est reconnu.
2. La personne consulte les conséquences de la suppression puis annule ou confirme explicitement. L’annulation ne change pas l’état de son compte.
3. Une demande échoue, expire selon la règle retenue ou devient inaccessible : expliquer l’état, sans présenter un bouton de récupération utilisable quand il ne l’est plus.

## États et cas limites

| Objet | État ou transition proposée | Observation |
| --- | --- | --- |
| Export | Demandé → Disponible | Un moyen de récupération est affiché au titulaire autorisé |
| Export | Demandé → Échec | Pas de lien présenté comme valide ; réessai si autorisé |
| Export | Disponible → Indisponible | Information neutre et aucun téléchargement |
| Suppression | Écran ouvert → Annulée | Compte inchangé |
| Suppression | Confirmée → Suppression réalisée | Accès au compte supprimé retiré ; autres effets selon politique validée |

## Critères d’acceptation

- [ ] **CA-33.1** (EF-33.1) — **Étant donné** que un membre ouvre Compte, **quand** il ne sélectionne aucun bouton, **alors** aucun export ni suppression n’est déclenché.
- [ ] **CA-33.2** (EF-33.2) — **Étant donné** que une demande est reçue mais l’archive n’est pas disponible, **quand** le membre vérifie son état, **alors** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- [ ] **CA-33.3** (EF-33.3) — **Étant donné** que A est titulaire d’une archive disponible, **quand** B tente d’utiliser son lien de récupération, **alors** B n’obtient ni le fichier ni son contenu.
- [ ] **CA-33.4** (EF-33.4) — **Étant donné** que l’écran de suppression est ouvert, **quand** le membre choisit Annuler, **alors** il retrouve le compte inchangé.
- [ ] **CA-33.5** (EF-33.5) — **Étant donné** que la suppression du compte est confirmée comme réalisée, **quand** l’ancien titulaire tente de rouvrir son espace, **alors** le compte supprimé ne redevient pas accessible par simple navigation.
- [ ] **CA-33.6** (EF-33.4) — **Étant donné** que le lien entre comptes NodeFriends et NodeWorld VR n’a pas été décidé, **quand** l’écran décrit la portée de la suppression, **alors** il n’affirme ni une suppression ni un maintien garanti du compte sur l’autre service.

## Points à valider

- Bloqué par arbitrage : données exportables (profil, médias, publications, relations, messages), masquage des données de tiers, format, délai, durée d’accès et possibilité d’annuler une demande.
- Bloqué par arbitrage : portée d’une suppression sur groupes et rôles, messages reçus par d’autres, posts partagés, archives en attente et situations nécessitant une conservation particulière.
- Si un lien de compte entre les services est un jour validé, redéfinir la responsabilité et la portée de chaque action.

## Références

- [Sommaire des spécifications](README.md)
- [Paramètres de compte](spec-11-parametres-compte.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
- [Messagerie](spec-09-messagerie.md)
