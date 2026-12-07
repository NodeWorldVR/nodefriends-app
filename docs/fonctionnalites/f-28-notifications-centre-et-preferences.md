# F-28 — Centre et préférences de notifications

- **Lot indicatif :** MVP interne ; canaux externes à prioriser
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-28 · Centre et préférences de notifications](../specs/spec-28-notifications-centre-et-preferences.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre au membre d’identifier une activité qui le concerne, de l’ouvrir si elle est encore accessible et de régler indépendamment ses canaux d’alerte.

## Acteurs et contexte

- Membre connecté consultant ses propres alertes.
- Un événement lié au membre peut provenir d’une demande d’ami, d’un commentaire, d’une mention, d’un message ou d’un groupe.

## Périmètre fonctionnel et niveau de validation

- **EF-28.1** — **Confirmé :** Les maquettes montrent une cloche dans l’en-tête et une rubrique Paramètres → Notifications où les catégories et les canaux sont distincts. Aucune page de centre d’alertes n’a été maquettée.
- **EF-28.2** — **Proposition MVP :** Le centre présente les alertes dans un ordre explicite, distingue lu et non lu et permet de marquer une alerte comme lue sans ouvrir le contenu.
- **EF-28.3** — **Proposition MVP :** Si une alerte ouvre une destination, les droits sont réévalués au moment de l’ouverture. Une alerte devenue inaccessible n’affiche plus d’extrait sensible et offre un retour au centre.
- **EF-28.4** — **Proposition MVP :** Une alerte interne ne constitue pas un message privé et ne modifie pas son état de lecture. Les préférences concernent chaque catégorie ; les messages et demandes restent consultables dans leurs espaces respectifs.
- **EF-28.5** — **Proposition après MVP :** Activer des alertes navigateur ou des récapitulatifs e-mail séparément des alertes internes, uniquement si les règles de consentement et de contenu sont arrêtées. L’emplacement des réglages dans la maquette ne fixe pas leur disponibilité au MVP.

> **Arbitrage produit validé.** Une notification ne donne aucun droit supplémentaire ; appliquer les restrictions actuelles, notamment le blocage entre comptes connectés, à l’ouverture de sa destination.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-28.01](../taches/t-28-01-identifier-les-evenements-et-les-preferences-par-canal.md) | Identifier les événements et les préférences par canal | Cadrage fonctionnel |
| [T-28.02](../taches/t-28-02-presenter-le-centre-dalertes-et-les-liens-encore-autorises.md) | Présenter le centre d’alertes et les liens encore autorisés | Réalisation / intégration |
| [T-28.03](../taches/t-28-03-recetter-lecture-desactivation-et-notification-vers-un-contenu-masque.md) | Recetter lecture, désactivation et notification vers un contenu masqué | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](f-21-blocage-et-masquage.md)

**Décisions liées :** [A-03](../taches/t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

- Bloqué par arbitrage : liste des événements MVP, regroupement des réactions, stratégie de compteur et moment où une alerte est considérée lue.
- Bloqué par arbitrage : les préférences affectent-elles l’historique, uniquement les alertes futures, ou les deux ?
- Confirmer quels canaux externes, quels aperçus et quelle conservation des alertes.

## Validation de la fonctionnalité

- [ ] **CA-28.1** — **Étant donné** que le membre ouvre les paramètres validés, **quand** il compare les catégories avec les réglages des canaux, **alors** les contrôles ne sont pas confondus.
- [ ] **CA-28.2** — **Étant donné** que le centre MVP contient deux alertes non lues, **quand** le membre marque la première comme lue, **alors** la seconde reste non lue.
- [ ] **CA-28.3** — **Étant donné** que une ancienne alerte concerne un post devenu privé, **quand** son destinataire l’ouvre sans droit actuel, **alors** aucun texte, auteur masqué ou média de ce post ne lui est révélé.
- [ ] **CA-28.4** — **Étant donné** que une alerte interne correspond à un message privé non lu, **quand** le membre marque seulement l’alerte comme lue, **alors** le message reste non lu dans la conversation.
- [ ] **CA-28.5** — **Étant donné** que un canal externe est proposé sans autorisation, **quand** le membre reste sur le canal interne, **alors** l’intitulé ne présente pas le canal externe comme actif.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
