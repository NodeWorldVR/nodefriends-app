# F-27 — Messagerie, droits et envoi

- **Lot indicatif :** MVP public proposé
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-27 · Messagerie, droits et envoi](../specs/spec-27-messagerie-droits-et-envoi.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre les échanges privés et rendre évident si un message est envoyé ou doit être repris, sans confondre envoi et lecture.

## Acteurs et contexte

Expéditeur, destinataire et participant à une conversation ; personnes connectées avec autorisations dépendant des règles de contact et du blocage.

## Périmètre fonctionnel et niveau de validation

- **EF-27.1** — Confirmé.** La messagerie PC présente une liste, **Rechercher une conversation**, l’échange sélectionné et **Écrire un message…**. **Messages** est accessible sur mobile.
- **EF-27.2** — Confirmé.** Depuis **Mes amis**, **Message** permet d’accéder à un échange. Le réglage **Qui peut t’envoyer un message ?** et la gestion de comptes bloqués figurent dans **Confidentialité**.
- **EF-27.3** — Proposition MVP.** Seuls les participants autorisés peuvent consulter l’échange. Avant un nouvel envoi, appliquer les règles de contact actuelles et le blocage.
- **EF-27.4** — Proposition MVP.** Ne pas envoyer un texte vide. Distinguer « en cours », « envoyé » et « échec ». Un statut « envoyé » n’est pas une preuve de lecture par le destinataire.
- **EF-27.5** — Proposition MVP.** En cas d’échec, conserver le texte et permettre de réessayer sans duplication du même message ; si le contact est interdit, informer sans révéler un réglage privé.
- **EF-27.6** — Après MVP.** Pièces jointes, messages de groupe, accusés de lecture et appels à cadrer séparément.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-27.01](../taches/t-27-01-definir-lautorisation-douvrir-et-de-contacter-un-destinataire.md) | Définir l’autorisation d’ouvrir et de contacter un destinataire | Cadrage fonctionnel |
| [T-27.02](../taches/t-27-02-raccorder-lenvoi-texte-et-les-resultats-distincts-dechec-ou-succes.md) | Raccorder l’envoi texte et les résultats distincts d’échec ou succès | Réalisation / intégration |
| [T-27.03](../taches/t-27-03-recetter-le-changement-de-droit-et-labsence-de-doublon-apres-relance.md) | Recetter le changement de droit et l’absence de doublon après relance | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)
- [F-21 · Blocage et masquage](f-21-blocage-et-masquage.md)

**Décisions liées :** [A-03](../taches/t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md), [A-06](../taches/t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)

**Bloqué par arbitrage :** règles par défaut et options de contact, traitement de l’historique après blocage, gestion des échanges inconnus, états non lus et composition mobile détaillée. Aucun choix de transport, de chiffrement ou d’identité partagée n’est fixé par la maquette.

## Validation de la fonctionnalité

- [ ] **CA-27.1** — Étant donné une conversation avec un ami, quand l’utilisateur sélectionne **Message** sur sa ligne, alors le destinataire affiché est cette personne.
- [ ] **CA-27.2** — Étant donné un compte tiers, quand il tente d’ouvrir l’échange, alors aucun contenu ni participant ne lui est révélé.
- [ ] **CA-27.3** — Étant donné qu’un destinataire modifie ses droits pendant la rédaction, quand l’expéditeur tente d’envoyer, alors l’envoi interdit n’est pas livré et le texte reste disponible.
- [ ] **CA-27.4** — Étant donné un texte vide ou seulement composé d’espaces, quand la personne tente d’envoyer, alors aucun message n’est ajouté.
- [ ] **CA-27.5** — Étant donné un envoi dont le résultat est perdu, quand l’expéditeur utilise la reprise, alors un seul exemplaire est présent après confirmation.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
