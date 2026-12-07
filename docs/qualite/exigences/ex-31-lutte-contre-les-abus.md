# EX-31 · Prévention des abus

[Sommaire](README.md) · [SPEC-31](../../specs/spec-31-lutte-contre-les-abus.md) · [Cas de test](../cas-de-test/ct-31-lutte-contre-les-abus.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-31.1 | Confirmé | Les paramètres de confidentialité comportent des choix sur les demandes et messages entrants ainsi qu’une section Comptes bloqués. La portée du blocage n’est pas fixée par cette vue. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-31.2 | Proposition MVP | Lorsqu’une demande ou une action ne peut pas aboutir en raison de la politique du produit ou d’un réglage de la cible, indiquer l’indisponibilité sans révéler un blocage, un réglage privé ou un signalement. | [CT-31.1](../cas-de-test/ct-31-lutte-contre-les-abus.md#ct-31-1) |
| EF-31.3 | Proposition MVP | Une action répétée involontairement (double appui ou retour après réponse incertaine) n’a qu’un effet fonctionnel sur le destinataire : pas d’averse de demandes ou de notifications pour le même geste. | [CT-31.2](../cas-de-test/ct-31-lutte-contre-les-abus.md#ct-31-2) |
| EF-31.4 | Proposition MVP | Lorsqu’un garde-fou contre les actions répétées est activé, préciser si l’action est refusée ou momentanément indisponible sans indiquer la méthode de détection. Les autres fonctions restent disponibles sauf mesure plus large explicite. | [CT-31.3](../cas-de-test/ct-31-lutte-contre-les-abus.md#ct-31-3), [CT-31.5](../cas-de-test/ct-31-lutte-contre-les-abus.md#ct-31-5) |
| EF-31.5 | Proposition MVP | Le masquage d’un contenu pour soi, le blocage d’un compte et le signalement sont des actions distinctes. Si elles sont présentées ensemble, chaque effet doit être annoncé avant confirmation. | [CT-31.4](../cas-de-test/ct-31-lutte-contre-les-abus.md#ct-31-4) |
| EF-31.6 | Après MVP / proposition | Étudier les réglages anti-sollicitation plus fins, par exemple pour les mentions ou invitations de groupe, sans les confondre avec l’audience des publications. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-31-lutte-contre-les-abus.md#points-à-valider).
