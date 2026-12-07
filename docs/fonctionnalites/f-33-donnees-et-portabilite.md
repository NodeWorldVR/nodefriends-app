# F-33 — Données personnelles et portabilité

- **Lot indicatif :** MVP public proposé ; modalités à arbitrer
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-33 · Données personnelles et portabilité](../specs/spec-33-donnees-et-portabilite.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre au membre de comprendre la portée et l’état de son export ainsi que les conséquences d’une suppression de compte, sans promettre des règles de conservation non arrêtées.

## Acteurs et contexte

- Membre agissant sur son propre compte ; propriétaire du compte et de la demande à vérifier selon le parcours à définir.
- Le partage ou non des comptes avec NodeWorld VR n’est pas décidé ; ne présumer d’aucun effet sur un autre service.

## Périmètre fonctionnel et niveau de validation

- **EF-33.1** — **Confirmé :** Paramètres → Compte montre « Télécharger mes données » et « Supprimer le compte » ; la suppression est présentée comme définitive. Les étapes après ces points d’entrée n’ont pas été maquettées.
- **EF-33.2** — **Proposition MVP :** Avant une demande d’export, indiquer le périmètre prévu, le résultat attendu et l’état visible. Distinguer demande reçue, archive disponible et tentative échouée ; ne pas annoncer un téléchargement terminé avant sa disponibilité.
- **EF-33.3** — **Proposition MVP :** Limiter la remise de l’export au titulaire autorisé. Un lien partagé, un autre compte ou une demande devenue inaccessible ne doit pas donner accès à un export privé.
- **EF-33.4** — **Proposition MVP :** Avant de confirmer la suppression, distinguer suppression du compte, déconnexion et autre fermeture éventuelle ; préciser les conséquences et signaler les éléments dont le sort dépend d’une politique non arrêtée.
- **EF-33.5** — **Proposition MVP :** Après suppression confirmée, ne plus offrir l’accès au compte supprimé. L’historique des conversations, le contenu de tiers, les groupes et leurs responsabilités obéissent à une règle distincte à préciser avant lancement ; ne pas promettre l’effacement universel.
- **EF-33.6** — **Proposition après MVP :** Étudier la réutilisation des contenus exportés, par exemple un import ou une migration volontaire ; l’existence d’un export ne valide aucun format ni compatibilité externe.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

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

- Bloqué par arbitrage : données exportables (profil, médias, publications, relations, messages), masquage des données de tiers, format, délai, durée d’accès et possibilité d’annuler une demande.
- Bloqué par arbitrage : portée d’une suppression sur groupes et rôles, messages reçus par d’autres, posts partagés, archives en attente et situations nécessitant une conservation particulière.
- Si un lien de compte entre les services est un jour validé, redéfinir la responsabilité et la portée de chaque action.

## Validation de la fonctionnalité

- [ ] **CA-33.1** — **Étant donné** que un membre ouvre Compte, **quand** il ne sélectionne aucun bouton, **alors** aucun export ni suppression n’est déclenché.
- [ ] **CA-33.2** — **Étant donné** que une demande est reçue mais l’archive n’est pas disponible, **quand** le membre vérifie son état, **alors** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- [ ] **CA-33.3** — **Étant donné** que A est titulaire d’une archive disponible, **quand** B tente d’utiliser son lien de récupération, **alors** B n’obtient ni le fichier ni son contenu.
- [ ] **CA-33.4** — **Étant donné** que l’écran de suppression est ouvert, **quand** le membre choisit Annuler, **alors** il retrouve le compte inchangé.
- [ ] **CA-33.5** — **Étant donné** que la suppression du compte est confirmée comme réalisée, **quand** l’ancien titulaire tente de rouvrir son espace, **alors** le compte supprimé ne redevient pas accessible par simple navigation.
- [ ] **CA-33.6** — **Étant donné** que le lien entre comptes NodeFriends et NodeWorld VR n’a pas été décidé, **quand** l’écran décrit la portée de la suppression, **alors** il n’affirme ni une suppression ni un maintien garanti du compte sur l’autre service.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
