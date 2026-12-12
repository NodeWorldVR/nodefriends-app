# SPEC-28 — Centre et préférences de notifications

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Permettre au membre d’identifier une activité qui le concerne, de l’ouvrir si elle est encore accessible et de régler indépendamment ses canaux d’alerte.

## Acteurs et préconditions

- Membre connecté consultant ses propres alertes.
- Un événement lié au membre peut provenir d’une demande d’ami ou de son acceptation, d’un commentaire ou d’une réponse, d’un groupe, de la modération ou de Messenger.

## Exigences fonctionnelles

- **EF-28.1** — **Confirmé :** Les maquettes montrent une cloche dans l’en-tête et une rubrique Paramètres → Notifications où les catégories et les canaux sont distincts. Aucune page de centre d’alertes n’a été maquettée.
- **EF-28.2** — **Confirmé :** Le centre affiche les alertes récentes en premier et compte les non lues. Une alerte devient lue à son ouverture ou avec « Marquer comme lue ».
- **EF-28.3** — **Proposition MVP :** Si une alerte ouvre une destination, les droits sont réévalués au moment de l’ouverture. Une alerte devenue inaccessible n’affiche plus d’extrait sensible et offre un retour au centre.
- **EF-28.4** — **Confirmé :** Une alerte interne ne constitue pas un message privé et ne modifie pas son état de lecture. Désactiver une catégorie empêche les nouvelles alertes sans effacer l’historique ; les messages et demandes restent dans leurs espaces respectifs.
- **EF-28.5** — **Proposition après MVP :** Activer des alertes navigateur ou des récapitulatifs e-mail séparément des alertes internes, uniquement si les règles de consentement et de contenu sont arrêtées. L’emplacement des réglages dans la maquette ne fixe pas leur disponibilité au MVP.

**Périmètre MVP confirmé.** La cloche affiche des alertes internes à NodeFriends pour les demandes d’amis et acceptations, les nouveaux commentaires et réponses, les invitations et décisions d’adhésion aux groupes, les décisions de modération et recours, et les nouveaux messages reçus dans Messenger. Un nouveau message reçu pendant que NodeFriends est connecté en direct donne une alerte distincte, sans extrait du message. Aucun import de l’historique Messenger ni rattrapage après une coupure. La lecture de cette alerte ne change jamais l’état de lecture dans Messenger. Aucun canal e-mail ou navigateur n’est activé dans ce lot.

## Parcours principaux

1. La personne ouvre la cloche, repère une demande non lue et ouvre les demandes d’amis. Elle peut ensuite revenir au centre.
2. La personne désactive une catégorie avant une nouvelle activité, constate l’absence de nouvelle alerte, sans perdre les anciennes, puis retrouve l’objet concerné dans sa rubrique.
3. La personne ouvre une notification ancienne dont la publication est désormais privée et reçoit une explication neutre.

## États et cas limites

| État | Action ou événement | Résultat |
| --- | --- | --- |
| Non lue | Marquer comme lue | Lue, compteur décrémenté |
| Non lue | Ouvrir une destination autorisée | Alerte marquée comme lue ; destination ouverte |
| Lue ou non lue | La destination devient inaccessible | Alerte neutre, sans lien exploitable ni extrait |
| Aucun événement | Ouvrir le centre | État vide distinct d’un échec de chargement |

## Critères d’acceptation

- [ ] **CA-28.1** (EF-28.1) — **Étant donné** que le membre ouvre les paramètres validés, **quand** il compare les catégories avec les réglages des canaux, **alors** les contrôles ne sont pas confondus.
- [ ] **CA-28.2** (EF-28.2) — **Étant donné** que le centre MVP contient deux alertes non lues, **quand** le membre marque la première comme lue, **alors** la seconde reste non lue.
- [ ] **CA-28.3** (EF-28.3) — **Étant donné** qu’une ancienne alerte concerne un post devenu privé, **quand** son destinataire l’ouvre sans droit actuel, **alors** aucun texte, auteur masqué ou média de ce post ne lui est révélé.
- [ ] **CA-28.4** (EF-28.4) — **Étant donné** qu’une alerte interne correspond à un message privé non lu, **quand** le membre marque seulement l’alerte comme lue, **alors** le message reste non lu dans la conversation.
- [ ] **CA-28.5** (EF-28.5) — **Étant donné** qu’un canal externe est proposé sans autorisation, **quand** le membre reste sur le canal interne, **alors** l’intitulé ne présente pas le canal externe comme actif.

## Points à valider

- Les canaux externes et la durée de conservation des alertes restent à décider hors de ce lot.
- Les événements d’amitié sont reçus à partir des événements existants de NodeWorld ; la recette utilise un serveur NodeWorld simulé, pas le service réel.

## Références

- [Sommaire des spécifications](README.md)
- [Paramètres : Notifications](spec-13-parametres-notifications.md)
- [Messagerie](spec-09-messagerie.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
