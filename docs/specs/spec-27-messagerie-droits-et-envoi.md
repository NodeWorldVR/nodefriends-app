# SPEC-27 — Messagerie, droits et envoi

## Objectif
Permettre les échanges privés et rendre évident si un message est envoyé ou doit être repris, sans confondre envoi et lecture.

## Acteurs et préconditions
Expéditeur, destinataire et participant à une conversation ; personnes connectées avec autorisations dépendant des règles de contact et du blocage.

## Exigences fonctionnelles
- **EF-27.1 — Confirmé.** La messagerie PC présente une liste, **Rechercher une conversation**, l’échange sélectionné et **Écrire un message…**. **Messages** est accessible sur mobile.
- **EF-27.2 — Confirmé.** Depuis **Mes amis**, **Message** permet d’accéder à un échange. Le réglage **Qui peut t’envoyer un message ?** et la gestion de comptes bloqués figurent dans **Confidentialité**.
- **EF-27.3 — Proposition MVP.** Seuls les participants autorisés peuvent consulter l’échange. Avant un nouvel envoi, appliquer les règles de contact actuelles et le blocage.
- **EF-27.4 — Proposition MVP.** Ne pas envoyer un texte vide. Distinguer « en cours », « envoyé » et « échec ». Un statut « envoyé » n’est pas une preuve de lecture par le destinataire.
- **EF-27.5 — Proposition MVP.** En cas d’échec, conserver le texte et permettre de réessayer sans duplication du même message ; si le contact est interdit, informer sans révéler un réglage privé.
- **EF-27.6 — Après MVP.** Pièces jointes, messages de groupe, accusés de lecture et appels à cadrer séparément.

## Parcours principaux
1. Ouvrir **Messages**, sélectionner une conversation ou la rechercher ; autre point d’entrée : **Message** à côté d’un ami.
2. Vérifier le nom du destinataire et écrire le texte.
3. Envoyer puis vérifier le résultat ; conserver ou reprendre la saisie si l’envoi échoue.

## États et cas limites
| Situation | Résultat observable proposé |
| --- | --- |
| Destinataire joignable | Composition et envoi possibles |
| Contact refusé ou devenu indisponible | Pas de livraison, message neutre, texte non perdu |
| Envoi en cours | Indication distincte de la réussite |
| Échec récupérable | Action de reprise, sans envoi dupliqué |
| Tiers ouvre une conversation par lien | Pas de participants, de texte ni d’extrait révélés |

## Critères d’acceptation
- **CA-27.1 (EF-27.1/EF-27.2)** Étant donné une conversation avec un ami, quand l’utilisateur sélectionne **Message** sur sa ligne, alors le destinataire affiché est cette personne.
- **CA-27.2 (EF-27.3)** Étant donné un compte tiers, quand il tente d’ouvrir l’échange, alors aucun contenu ni participant ne lui est révélé.
- **CA-27.3 (EF-27.3/EF-27.5)** Étant donné qu’un destinataire modifie ses droits pendant la rédaction, quand l’expéditeur tente d’envoyer, alors l’envoi interdit n’est pas livré et le texte reste disponible.
- **CA-27.4 (EF-27.4)** Étant donné un texte vide ou seulement composé d’espaces, quand la personne tente d’envoyer, alors aucun message n’est ajouté.
- **CA-27.5 (EF-27.4/EF-27.5)** Étant donné un envoi dont le résultat est perdu, quand l’expéditeur utilise la reprise, alors un seul exemplaire est présent après confirmation.

## Points à valider
**Bloqué par arbitrage :** règles par défaut et options de contact, traitement de l’historique après blocage, gestion des échanges inconnus, états non lus et composition mobile détaillée. Aucun choix de transport, de chiffrement ou d’identité partagée n’est fixé par la maquette.

## Références
Maquettes « Messagerie », « Amis », « Paramètres → Confidentialité » ; [recherche](spec-24-recherche-et-decouverte.md).
