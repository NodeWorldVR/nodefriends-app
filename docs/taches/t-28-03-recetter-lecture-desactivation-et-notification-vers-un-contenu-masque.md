# T-28.03 — Recetter lecture, désactivation et notification vers un contenu masqué

- **Fonctionnalité :** [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)
- **Type :** Recette
- **Lot indicatif :** MVP interne ; canaux externes à prioriser
- **État :** Recette Playwright exécutée localement avec PostgreSQL et NodeWorld simulé
- **Références :** [SPEC-28 · Centre et préférences de notifications](../specs/spec-28-notifications-centre-et-preferences.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter lecture, désactivation et notification vers un contenu masqué.

## Périmètre et travail

- **EF-28.2** — **Confirmé :** Le centre compte les non lues et marqu’une alerte comme lue à son ouverture ou via un bouton.
- **EF-28.3** — **Proposition MVP :** Si une alerte ouvre une destination, les droits sont réévalués au moment de l’ouverture. Une alerte devenue inaccessible n’affiche plus d’extrait sensible et offre un retour au centre.
- **EF-28.4** — **Confirmé :** Une alerte interne ne constitue pas un message privé et ne modifie pas son état de lecture. La désactivation d’une catégorie empêche les alertes futures, sans effacer l’historique ; les messages et demandes restent consultables dans leurs espaces respectifs.
- **EF-28.5** — **Proposition après MVP :** Activer des alertes navigateur ou des récapitulatifs e-mail séparément des alertes internes, uniquement si les règles de consentement et de contenu sont arrêtées. L’emplacement des réglages dans la maquette ne fixe pas leur disponibilité au MVP.

## Dépendances et décisions

- [T-28.01 · Identifier les événements et les préférences par canal](./t-28-01-identifier-les-evenements-et-les-preferences-par-canal.md)
- [T-28.02 · Présenter le centre d’alertes et les liens encore autorisés](./t-28-02-presenter-le-centre-dalertes-et-les-liens-encore-autorises.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-28.2** — **Étant donné** que le centre MVP contient deux alertes non lues, **quand** le membre marque la première comme lue, **alors** la seconde reste non lue.
- [ ] **CA-28.3** — **Étant donné** qu’une ancienne alerte concerne un post devenu privé, **quand** son destinataire l’ouvre sans droit actuel, **alors** aucun texte, auteur masqué ou média de ce post ne lui est révélé.
- [ ] **CA-28.4** — **Étant donné** qu’une alerte interne correspond à un message privé non lu, **quand** le membre marque seulement l’alerte comme lue, **alors** le message reste non lu dans la conversation.
- [ ] **CA-28.5** — **Étant donné** qu’un canal externe est proposé sans autorisation, **quand** le membre reste sur le canal interne, **alors** l’intitulé ne présente pas le canal externe comme actif.

## Livrable attendu

La recette locale couvre deux messages de même texte, deux onglets, une répétition du même événement, une coupure sans rattrapage, un contenu masqué et l’indépendance de lecture. Elle ne vérifie pas le service NodeWorld réel.
