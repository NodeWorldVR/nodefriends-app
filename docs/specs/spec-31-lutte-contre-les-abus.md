# SPEC-31 — Prévention des abus

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Protéger les usages ordinaires contre le harcèlement répétitif, les actions en masse et les sollicitations indésirables, avec des retours compréhensibles.

## Acteurs et préconditions

- Membre qui utilise une action sociale ; destinataire de demandes, messages, mentions ou commentaires ; personne habilitée au traitement des abus.
- La confidentialité et la gestion des comptes bloqués apparaissent dans la maquette ; les garde-fous qui suivent ne sont pas confirmés.

## Exigences fonctionnelles

- **EF-31.1** — **Confirmé :** Les paramètres de confidentialité comportent des choix sur les demandes et messages entrants ainsi qu’une section Comptes bloqués. La portée du blocage n’est pas fixée par cette vue.
- **EF-31.2** — **Proposition MVP :** Lorsqu’une demande ou une action ne peut pas aboutir en raison de la politique du produit ou d’un réglage de la cible, indiquer l’indisponibilité sans révéler un blocage, un réglage privé ou un signalement.
- **EF-31.3** — **Proposition MVP :** Une action répétée involontairement (double appui ou retour après réponse incertaine) n’a qu’un effet fonctionnel sur le destinataire : pas d’averse de demandes ou de notifications pour le même geste.
- **EF-31.4** — **Proposition MVP :** Lorsqu’un garde-fou contre les actions répétées est activé, préciser si l’action est refusée ou momentanément indisponible sans indiquer la méthode de détection. Les autres fonctions restent disponibles sauf mesure plus large explicite.
- **EF-31.5** — **Proposition MVP :** Le masquage d’un contenu pour soi, le blocage d’un compte et le signalement sont des actions distinctes. Si elles sont présentées ensemble, chaque effet doit être annoncé avant confirmation.
- **EF-31.6** — **Proposition après MVP :** Étudier les réglages anti-sollicitation plus fins, par exemple pour les mentions ou invitations de groupe, sans les confondre avec l’audience des publications.

**Validé pour le MVP.** Les seuils s’appliquent séparément à chaque membre, sur des fenêtres glissantes :

| Actions réussies | Seuil |
| --- | --- |
| Publier depuis le compositeur, sur le fil ou dans un groupe | 5 par 10 min |
| Publier un commentaire ou une réponse | 15 par 10 min |
| Créer une invitation de groupe, nominative ou par lien | 10 par heure |

Un brouillon, une action refusée et la répétition d’une invitation nominative déjà en attente ne comptent pas. Une limite ne bloque que l’action en cause ; la lecture et les autres actions autorisées restent possibles. L’interface indique quand réessayer, sans afficher de donnée sur un autre membre. Les demandes d’amis et la messagerie continuent à suivre les limites de NodeWorld. Les signalements gardent la protection existante contre les doublons, sans nouveau quota.

## Parcours principaux

1. Deux sollicitations répétées ne se transforment pas en deux demandes actives identiques. Le destinataire peut traiter la demande sans subir une alerte répétitive.
2. Après un refus, le demandeur voit un résultat neutre. Il ne peut pas déduire d’un message spécifique que l’autre personne l’a bloqué.
3. Si un garde-fou temporaire s’applique, le membre sait que l’action en question n’a pas abouti et garde accès à la lecture quand aucune mesure plus large ne s’applique.

## États et cas limites

- Demande identique déjà en attente ; action concurrente depuis deux sessions ; destinataire devenu inaccessible avant validation ; erreur incertaine distincte d’un refus confirmé ; spam signalé mais non qualifié.

## Critères d’acceptation

- [ ] **CA-31.1** (EF-31.2) — **Étant donné** que le produit refuse qu’A ouvre un échange avec B, **quand** A essaie depuis un raccourci de profil, **alors** le refus ne présente ni « B vous a bloqué » ni les réglages de B.
- [ ] **CA-31.2** (EF-31.3) — **Étant donné** que une demande existe et attend une décision, **quand** l’émetteur répète la même demande involontairement, **alors** le destinataire ne reçoit pas une deuxième demande active ni une deuxième alerte pour cette répétition.
- [x] **CA-31.3** (EF-31.4) — **Étant donné** qu’une des actions ci-dessus est temporairement limitée, **quand** le membre consulte le fil, **alors** la lecture autorisée reste disponible.
- [ ] **CA-31.4** (EF-31.5) — **Étant donné** que le membre choisit uniquement de masquer un post, **quand** il valide ce choix, **alors** aucun dossier de modération n’est créé sans signalement distinct.
- [x] **CA-31.5** (EF-31.4) — **Étant donné** qu’une action est refusée avec certitude, **quand** le membre rouvre la vue, **alors** l’action n’est pas affichée comme réussie.

**Recette locale.** Playwright sur PostgreSQL teste les soumissions concurrentes, la portée par membre et type, l’absence d’écriture et d’alerte après refus, le maintien du brouillon et le retour à la normale après expiration. NodeWorld reste simulé.

## Points à valider

- Hors de ce lot : masquage personnel, détection avancée et mesures de modération. Aucun changement de blocage ou de droit. Les repartages ne passent pas par le compositeur et ne sont pas inclus dans ces seuils.
- Confirmer l’effet exact d’un blocage ou masquage sur demandes, groupes communs, mentions et conversations déjà existantes.

## Références

- [Sommaire des spécifications](README.md)
- [Amis](spec-07-amis.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
- [Signalements](spec-29-signalements.md)
