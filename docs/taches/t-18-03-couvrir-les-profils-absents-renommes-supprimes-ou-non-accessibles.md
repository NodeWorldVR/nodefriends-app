# T-18.03 — Couvrir les profils absents, renommés, supprimés ou non accessibles

- **Fonctionnalité :** [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** MVP public proposé
- **État :** Actions et accès direct vérifiés localement avec NodeWorld et Messenger simulés
- **Références :** [SPEC-18 · Profils publics et profils d’autres membres](../specs/spec-18-profils-publics.md) · [Sommaire des tâches](README.md)

## Objectif

Couvrir les profils absents, renommés, supprimés ou non accessibles.

## Périmètre et travail

- **EF-18.3** — **Confirmé.** Les actions de relation reflètent l’état réel : ajouter, demande en attente ou relation existante, selon les permissions. « Envoyer un message » n’est proposé que lorsque la règle d’accès à la messagerie l’autorise.
- **EF-18.4** — **Proposition MVP.** Les onglets « Publications » et « Médias » n’affichent aucun extrait, miniature ni total d’éléments inaccessibles. Un état vide reste compréhensible sans révéler de contenu masqué.

- Décision appliquée : Entre comptes bloqués connectés, le profil est masqué dans les deux sens ; ne pas laisser une ancienne URL contourner le blocage.

## Dépendances et décisions

Sur la fiche d’un autre membre, un lecteur connecté voit les actions d’amitié applicables : ajouter, demande en cours, accepter ou refuser une demande reçue. Les actions utilisent la relation et les identifiants vérifiés auprès de NodeWorld à chaque action, sans nouvelle base d’amitiés. Un raccourci Message mène à la conversation si la messagerie est accessible ; consulter le profil ne marque aucun message comme lu. Les profils fermés, absents ou masqués entre comptes bloqués ne révèlent pas leurs champs. L’URL NodeFriends repose sur l’identifiant stable et ne change pas quand le pseudo est actualisé.

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-18.3** — Étant donné une demande d’ami déjà envoyée, quand le demandeur rouvre le profil de l’autre membre, alors l’état de demande en cours remplace le bouton d’ajout initial.
- [x] **CA-18.4** — Étant donné un média hors audience, quand le lecteur consulte « Médias », alors aucune miniature, aucun extrait et aucun compteur issu de cet élément ne s’affiche.
- [x] **CA-18.5** — Étant donné un profil devenu inaccessible, quand le lecteur ouvre son lien, alors il n’obtient aucun champ du profil et dispose d’une issue.

- [ ] **Recette de l’arbitrage** — Avant/après blocage, ouvrir la même URL de profil avec le compte identifié ; après blocage, aucun champ n’est révélé.

**Recette locale :** `tests/profile-actions.unit.test.ts` et `tests/e2e-db/own-profile.spec.ts`. On vérifie les demandes envoyées et reçues, le refus, l’acceptation, le raccourci Message, la stabilité de l’URL après renommage, puis le refus des profils bloqués, fermés ou absents. Aucune modification du service NodeWorld ou de Messenger.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
