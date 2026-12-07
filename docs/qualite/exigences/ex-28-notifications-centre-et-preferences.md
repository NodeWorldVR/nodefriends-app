# EX-28 · Centre et préférences de notifications

[Sommaire](README.md) · [SPEC-28](../../specs/spec-28-notifications-centre-et-preferences.md) · [Cas de test](../cas-de-test/ct-28-notifications-centre-et-preferences.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-28.1 | Confirmé | Les maquettes montrent une cloche dans l’en-tête et une rubrique Paramètres → Notifications où les catégories et les canaux sont distincts. Aucune page de centre d’alertes n’a été maquettée. | [CT-28.1](../cas-de-test/ct-28-notifications-centre-et-preferences.md#ct-28-1) |
| EF-28.2 | Proposition MVP | Le centre présente les alertes dans un ordre explicite, distingue lu et non lu et permet de marquer une alerte comme lue sans ouvrir le contenu. | [CT-28.2](../cas-de-test/ct-28-notifications-centre-et-preferences.md#ct-28-2) |
| EF-28.3 | Proposition MVP | Si une alerte ouvre une destination, les droits sont réévalués au moment de l’ouverture. Une alerte devenue inaccessible n’affiche plus d’extrait sensible et offre un retour au centre. | [CT-28.3](../cas-de-test/ct-28-notifications-centre-et-preferences.md#ct-28-3) |
| EF-28.4 | Proposition MVP | Une alerte interne ne constitue pas un message privé et ne modifie pas son état de lecture. Les préférences concernent chaque catégorie ; les messages et demandes restent consultables dans leurs espaces respectifs. | [CT-28.4](../cas-de-test/ct-28-notifications-centre-et-preferences.md#ct-28-4) |
| EF-28.5 | Après MVP / proposition | Activer des alertes navigateur ou des récapitulatifs e-mail séparément des alertes internes, uniquement si les règles de consentement et de contenu sont arrêtées. L’emplacement des réglages dans la maquette ne fixe pas leur disponibilité au MVP. | [CT-28.5](../cas-de-test/ct-28-notifications-centre-et-preferences.md#ct-28-5) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-28-notifications-centre-et-preferences.md#points-à-valider).
