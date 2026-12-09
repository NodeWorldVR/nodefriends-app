# T-31.01 — Identifier les actions exposées au spam et leurs garde-fous

- **Fonctionnalité :** [F-31 · Prévention des abus](../fonctionnalites/f-31-lutte-contre-les-abus.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle de confiance avant ouverture
- **État :** Périmètre des limites validé et documenté
- **Références :** [SPEC-31 · Prévention des abus](../specs/spec-31-lutte-contre-les-abus.md) · [Sommaire des tâches](README.md)

## Objectif

Identifier les actions exposées au spam et leurs garde-fous.

## Périmètre et travail

- **EF-31.1** — **Confirmé :** Les paramètres de confidentialité comportent des choix sur les demandes et messages entrants ainsi qu’une section Comptes bloqués. La portée du blocage n’est pas fixée par cette vue.
- **EF-31.2** — **Proposition MVP :** Lorsqu’une demande ou une action ne peut pas aboutir en raison de la politique du produit ou d’un réglage de la cible, indiquer l’indisponibilité sans révéler un blocage, un réglage privé ou un signalement.
- **EF-31.5** — **Proposition MVP :** Le masquage d’un contenu pour soi, le blocage d’un compte et le signalement sont des actions distinctes. Si elles sont présentées ensemble, chaque effet doit être annoncé avant confirmation.

## Dépendances et décisions

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)
- [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)
- [A-12 · Quels rôles et publics pour la première ouverture ?](./t-00-12-faire-valider-a-12-quels-roles-et-publics-pour-la-premiere-ouverture.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-31.1** — **Étant donné** que le produit refuse qu’A ouvre un échange avec B, **quand** A essaie depuis un raccourci de profil, **alors** le refus ne présente ni « B vous a bloqué » ni les réglages de B.
- [ ] **CA-31.2** — **Étant donné** que une demande existe et attend une décision, **quand** l’émetteur répète la même demande involontairement, **alors** le destinataire ne reçoit pas une deuxième demande active ni une deuxième alerte pour cette répétition.

## Livrable attendu

Les trois seuils confirmés sont décrits dans SPEC-31. Aucun quota local supplémentaire pour les amitiés, Messenger et les signalements. Le masquage personnel est un arbitrage distinct.
