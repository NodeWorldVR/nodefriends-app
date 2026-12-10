# T-27.01 — Définir l’autorisation d’ouvrir et de contacter un destinataire

- **Fonctionnalité :** [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé
- **État :** Recette locale sur API REST et WebSocket Messenger simulés ; intégration réelle non recettée
- **Références :** [SPEC-27 · Messagerie, droits et envoi](../specs/spec-27-messagerie-droits-et-envoi.md) · [Sommaire des tâches](README.md)

## Objectif

Définir l’autorisation d’ouvrir et de contacter un destinataire.

## Périmètre et travail

- **EF-27.1** — Confirmé.** La messagerie PC présente une liste, **Rechercher une conversation**, l’échange sélectionné et **Écrire un message…**. **Messages** est accessible sur mobile.
- **EF-27.2** — Confirmé.** Depuis **Mes amis**, **Message** permet d’accéder à un échange. Le réglage **Qui peut t’envoyer un message ?** et la gestion de comptes bloqués figurent dans **Confidentialité**.
- **EF-27.6** — Après MVP.** Pièces jointes, messages de groupe, accusés de lecture et appels à cadrer séparément.

- Décision appliquée : Traiter la politique comme celle du Messenger partagé : ami direct ; non-ami, demande ; échange accepté encore inscriptible après fin d’amitié sauf blocage.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)
- [A-06 · Qui peut écrire à qui ?](./t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-27.1** — Étant donné une conversation avec un ami, quand l’utilisateur sélectionne **Message** sur sa ligne, alors le destinataire affiché est cette personne.
- [x] **CA-27.2** — Étant donné un compte tiers, quand il tente d’ouvrir l’échange, alors aucun contenu ni participant ne lui est révélé.
- [x] **CA-27.5** — Étant donné un envoi dont le résultat est perdu, quand l’expéditeur utilise la reprise, alors un seul exemplaire est présent après confirmation.

- [ ] **Recette de l’arbitrage** — En staging, reproduire chaque transition dans NodeFriends et vérifier les mêmes droits et l’historique dans Messenger.

**Recette locale.** Le raccourci Message retrouve l’historique de l’ami. Un tiers n’accède ni aux participants ni aux messages avec l’identifiant de cet échange.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
