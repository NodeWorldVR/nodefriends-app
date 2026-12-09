# SPEC-28 — Centre et préférences de notifications

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Permettre au membre d’identifier une activité qui le concerne, de l’ouvrir si elle est encore accessible et de régler indépendamment ses canaux d’alerte.

## Acteurs et préconditions

- Membre connecté consultant ses propres alertes.
- Un événement lié au membre peut provenir d’une demande d’ami, d’un commentaire, d’une mention, d’un message ou d’un groupe.

## Exigences fonctionnelles

- **EF-28.1** — **Confirmé :** Les maquettes montrent une cloche dans l’en-tête et une rubrique Paramètres → Notifications où les catégories et les canaux sont distincts. Aucune page de centre d’alertes n’a été maquettée.
- **EF-28.2** — **Proposition MVP :** Le centre présente les alertes dans un ordre explicite, distingue lu et non lu et permet de marquer une alerte comme lue sans ouvrir le contenu.
- **EF-28.3** — **Proposition MVP :** Si une alerte ouvre une destination, les droits sont réévalués au moment de l’ouverture. Une alerte devenue inaccessible n’affiche plus d’extrait sensible et offre un retour au centre.
- **EF-28.4** — **Proposition MVP :** Une alerte interne ne constitue pas un message privé et ne modifie pas son état de lecture. Les préférences concernent chaque catégorie ; les messages et demandes restent consultables dans leurs espaces respectifs.
- **EF-28.5** — **Proposition après MVP :** Activer des alertes navigateur ou des récapitulatifs e-mail séparément des alertes internes, uniquement si les règles de consentement et de contenu sont arrêtées. L’emplacement des réglages dans la maquette ne fixe pas leur disponibilité au MVP.

**Périmètre MVP confirmé.** La cloche affiche des alertes internes à NodeFriends pour les demandes d’amis et acceptations, les nouveaux commentaires et réponses, les invitations et décisions d’adhésion aux groupes, les décisions de modération et recours, et les nouveaux messages reçus dans Messenger. Un message reçu donne une alerte distincte, sans extrait du message. La lecture de cette alerte ne change jamais l’état de lecture dans Messenger. Aucun canal e-mail ou navigateur n’est activé dans ce lot.

## Parcours principaux

1. La personne ouvre la cloche, repère une demande non lue et ouvre les demandes d’amis. Elle peut ensuite revenir au centre.
2. La personne désactive une catégorie avant une nouvelle activité, constate l’absence de nouvelle alerte selon le comportement retenu, puis retrouve l’objet concerné dans sa rubrique.
3. La personne ouvre une notification ancienne dont la publication est désormais privée et reçoit une explication neutre.

## États et cas limites

| État proposé | Action ou événement | Résultat |
| --- | --- | --- |
| Non lue | Marquer comme lue | Lue, indicateur ajusté selon la convention retenue |
| Non lue | Ouvrir une destination autorisée | Destination ouverte ; marquage automatique à arbitrer |
| Lue ou non lue | La destination devient inaccessible | Alerte neutre, sans lien exploitable ni extrait |
| Aucun événement | Ouvrir le centre | État vide distinct d’un échec de chargement |

## Critères d’acceptation

- [ ] **CA-28.1** (EF-28.1) — **Étant donné** que le membre ouvre les paramètres validés, **quand** il compare les catégories avec les réglages des canaux, **alors** les contrôles ne sont pas confondus.
- [ ] **CA-28.2** (EF-28.2) — **Étant donné** que le centre MVP contient deux alertes non lues, **quand** le membre marque la première comme lue, **alors** la seconde reste non lue.
- [ ] **CA-28.3** (EF-28.3) — **Étant donné** que une ancienne alerte concerne un post devenu privé, **quand** son destinataire l’ouvre sans droit actuel, **alors** aucun texte, auteur masqué ou média de ce post ne lui est révélé.
- [ ] **CA-28.4** (EF-28.4) — **Étant donné** que une alerte interne correspond à un message privé non lu, **quand** le membre marque seulement l’alerte comme lue, **alors** le message reste non lu dans la conversation.
- [ ] **CA-28.5** (EF-28.5) — **Étant donné** que un canal externe est proposé sans autorisation, **quand** le membre reste sur le canal interne, **alors** l’intitulé ne présente pas le canal externe comme actif.

## Points à valider

- À valider : état initial du centre, stratégie de compteur, moment où une alerte est considérée lue et effet des préférences sur l’historique.
- Bloqué par arbitrage : les préférences affectent-elles l’historique, uniquement les alertes futures, ou les deux ?
- Confirmer quels canaux externes, quels aperçus et quelle conservation des alertes.

## Références

- [Sommaire des spécifications](README.md)
- [Paramètres : Notifications](spec-13-parametres-notifications.md)
- [Messagerie](spec-09-messagerie.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
