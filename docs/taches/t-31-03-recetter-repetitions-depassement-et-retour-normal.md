# T-31.03 — Recetter répétitions, dépassement et retour normal

- **Fonctionnalité :** [F-31 · Prévention des abus](../fonctionnalites/f-31-lutte-contre-les-abus.md)
- **Type :** Recette
- **Lot indicatif :** Socle de confiance avant ouverture
- **État :** Recette locale des limites réussie ; masquage personnel non couvert
- **Références :** [SPEC-31 · Prévention des abus](../specs/spec-31-lutte-contre-les-abus.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter répétitions, dépassement et retour normal.

## Périmètre et travail

- **EF-31.3** — **Proposition MVP :** Une action répétée involontairement (double appui ou retour après réponse incertaine) n’a qu’un effet fonctionnel sur le destinataire : pas d’averse de demandes ou de notifications pour le même geste.
- **EF-31.4** — **Proposition MVP :** Lorsqu’un garde-fou contre les actions répétées est activé, préciser si l’action est refusée ou momentanément indisponible sans indiquer la méthode de détection. Les autres fonctions restent disponibles sauf mesure plus large explicite.
- **EF-31.5** — **Proposition MVP :** Le masquage d’un contenu pour soi, le blocage d’un compte et le signalement sont des actions distinctes. Si elles sont présentées ensemble, chaque effet doit être annoncé avant confirmation.

## Dépendances et décisions

- [T-31.01 · Identifier les actions exposées au spam et leurs garde-fous](./t-31-01-identifier-les-actions-exposees-au-spam-et-leurs-garde-fous.md)
- [T-31.02 · Présenter une limitation et une reprise sans révéler des informations privées](./t-31-02-presenter-une-limitation-et-une-reprise-sans-reveler-des-informations-privees.md)
- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)
- [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-31.3** — **Étant donné** qu’une publication, un commentaire ou une invitation est temporairement limité, **quand** le membre consulte le fil, **alors** la lecture autorisée reste disponible.
- [ ] **CA-31.4** — **Étant donné** que le membre choisit uniquement de masquer un post, **quand** il valide ce choix, **alors** aucun dossier de modération n’est créé sans signalement distinct.
- [x] **CA-31.5** — **Étant donné** qu’une action est refusée avec certitude, **quand** le membre rouvre la vue, **alors** l’action n’est pas affichée comme réussie.

## Livrable attendu

La recette PostgreSQL et NodeWorld simulé couvre la concurrence, les trois seuils, la répétition d’une invitation existante, la lecture autorisée, la conservation d’un brouillon et la reprise à expiration.
