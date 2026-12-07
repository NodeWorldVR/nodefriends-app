# F-31 — Prévention des abus

- **Lot indicatif :** Socle de confiance avant ouverture
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-31 · Prévention des abus](../specs/spec-31-lutte-contre-les-abus.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Protéger les usages ordinaires contre le harcèlement répétitif, les actions en masse et les sollicitations indésirables, avec des retours compréhensibles.

## Acteurs et contexte

- Membre qui utilise une action sociale ; destinataire de demandes, messages, mentions ou commentaires ; personne habilitée au traitement des abus.
- La confidentialité et la gestion des comptes bloqués apparaissent dans la maquette ; les garde-fous qui suivent ne sont pas confirmés.

## Périmètre fonctionnel et niveau de validation

- **EF-31.1** — **Confirmé :** Les paramètres de confidentialité comportent des choix sur les demandes et messages entrants ainsi qu’une section Comptes bloqués. La portée du blocage n’est pas fixée par cette vue.
- **EF-31.2** — **Proposition MVP :** Lorsqu’une demande ou une action ne peut pas aboutir en raison de la politique du produit ou d’un réglage de la cible, indiquer l’indisponibilité sans révéler un blocage, un réglage privé ou un signalement.
- **EF-31.3** — **Proposition MVP :** Une action répétée involontairement (double appui ou retour après réponse incertaine) n’a qu’un effet fonctionnel sur le destinataire : pas d’averse de demandes ou de notifications pour le même geste.
- **EF-31.4** — **Proposition MVP :** Lorsqu’un garde-fou contre les actions répétées est activé, préciser si l’action est refusée ou momentanément indisponible sans indiquer la méthode de détection. Les autres fonctions restent disponibles sauf mesure plus large explicite.
- **EF-31.5** — **Proposition MVP :** Le masquage d’un contenu pour soi, le blocage d’un compte et le signalement sont des actions distinctes. Si elles sont présentées ensemble, chaque effet doit être annoncé avant confirmation.
- **EF-31.6** — **Proposition après MVP :** Étudier les réglages anti-sollicitation plus fins, par exemple pour les mentions ou invitations de groupe, sans les confondre avec l’audience des publications.

> **Arbitrages produit validés.** La modération humaine et le blocage sont distincts : blocage coupe les nouveaux messages et demandes, même si les personnes restent dans un groupe commun ; historique de messages en lecture seule. La détection, les seuils et mesures anti-abus n’ont pas été arbitrés.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-31.01](../taches/t-31-01-identifier-les-actions-exposees-au-spam-et-leurs-garde-fous.md) | Identifier les actions exposées au spam et leurs garde-fous | Cadrage fonctionnel |
| [T-31.02](../taches/t-31-02-presenter-une-limitation-et-une-reprise-sans-reveler-des-informations-privees.md) | Présenter une limitation et une reprise sans révéler des informations privées | Réalisation / intégration |
| [T-31.03](../taches/t-31-03-recetter-repetitions-depassement-et-retour-normal.md) | Recetter répétitions, dépassement et retour normal | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-19 · Relations et invitations entre membres](f-19-relations-et-invitations.md)
- [F-27 · Messagerie, droits et envoi](f-27-messagerie-droits-et-envoi.md)
- [F-29 · Signalements](f-29-signalements.md)

**Décisions liées :** [A-12](../taches/t-00-12-faire-valider-a-12-quels-roles-et-publics-pour-la-premiere-ouverture.md)

- Bloqué par arbitrage : garde-fous, seuils, durée et messages, demandes déjà pendantes lors d’un blocage, règles de mentions et de masquage personnel.

## Validation de la fonctionnalité

- [ ] **CA-31.1** — **Étant donné** que le produit refuse qu’A ouvre un échange avec B, **quand** A essaie depuis un raccourci de profil, **alors** le refus ne présente ni « B vous a bloqué » ni les réglages de B.
- [ ] **CA-31.2** — **Étant donné** que une demande existe et attend une décision, **quand** l’émetteur répète la même demande involontairement, **alors** le destinataire ne reçoit pas une deuxième demande active ni une deuxième alerte pour cette répétition.
- [ ] **CA-31.3** — **Étant donné** que une limitation temporaire vise uniquement l’envoi de demandes, **quand** le membre consulte le fil, **alors** la lecture autorisée reste disponible.
- [ ] **CA-31.4** — **Étant donné** que le membre choisit uniquement de masquer un post, **quand** il valide ce choix, **alors** aucun dossier de modération n’est créé sans signalement distinct.
- [ ] **CA-31.5** — **Étant donné** que une action est refusée avec certitude, **quand** le membre rouvre la vue, **alors** l’action n’est pas affichée comme réussie.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)
