# T-31.02 — Présenter une limitation et une reprise sans révéler des informations privées

- **Fonctionnalité :** [F-31 · Prévention des abus](../fonctionnalites/f-31-lutte-contre-les-abus.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle de confiance avant ouverture
- **État :** Raccordé pour les limites validées ; masquage personnel à arbitrer séparément
- **Références :** [SPEC-31 · Prévention des abus](../specs/spec-31-lutte-contre-les-abus.md) · [Sommaire des tâches](README.md)

## Objectif

Présenter une limitation et une reprise sans révéler des informations privées.

## Périmètre et travail

- **EF-31.3** — **Proposition MVP :** Une action répétée involontairement (double appui ou retour après réponse incertaine) n’a qu’un effet fonctionnel sur le destinataire : pas d’averse de demandes ou de notifications pour le même geste.
- **EF-31.4** — **Proposition MVP :** Lorsqu’un garde-fou contre les actions répétées est activé, préciser si l’action est refusée ou momentanément indisponible sans indiquer la méthode de détection. Les autres fonctions restent disponibles sauf mesure plus large explicite.
- **EF-31.6** — **Proposition après MVP :** Étudier les réglages anti-sollicitation plus fins, par exemple pour les mentions ou invitations de groupe, sans les confondre avec l’audience des publications.

## Dépendances et décisions

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)
- [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-31.3** — **Étant donné** qu’une publication, un commentaire ou une invitation est temporairement limité, **quand** le membre consulte le fil, **alors** la lecture autorisée reste disponible.
- [ ] **CA-31.4** — **Étant donné** que le membre choisit uniquement de masquer un post, **quand** il valide ce choix, **alors** aucun dossier de modération n’est créé sans signalement distinct.

## Livrable attendu

Les trois mutations valides comptent dans leur fenêtre glissante. Une limite dépassée refuse l’action avec un délai de reprise ; lecture et brouillons restent disponibles. La consommation du quota et la mutation sont atomiques.
