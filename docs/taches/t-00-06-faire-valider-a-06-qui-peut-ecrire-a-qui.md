# T-00.06 — Faire valider A-06 : Qui peut écrire à qui

- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Qui peut écrire à qui ?

## Périmètre validé

Réutiliser les mêmes conversations, les mêmes règles et le stockage partagé de **NodeWorld VR Messenger** via son API REST et son WebSocket existants. Pas de nouvelle base de messages. Amis : envoi direct ; non-amis : demande ; après perte d’amitié, un échange déjà accepté reste normalement inscriptible, sauf blocage. Blocage : aucun nouvel envoi dans les deux sens et historique conservé en lecture seule.

## Suite et périmètre non décidé

Vérifier sessions/jetons, même conversation et cohérence du blocage dans les deux applications en staging. Ne pas remplacer un refus du service par une autorisation ou restriction uniquement d’interface.

## Vérification de clôture

- [x] Choix de Nicolas et périmètre documentés.
- [x] Points non validés explicitement distingués.

## Recette à préparer (pas exécutée)

- [ ] Envoyer depuis NodeFriends et relire le même échange dans Messenger ; vérifier demande non-ami, envoi après fin d’amitié sur fil accepté et refus après blocage dans les deux sens.

[ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

## Fonctionnalités concernées

- [F-12 · Paramètres : Confidentialité](../fonctionnalites/f-12-parametres-confidentialite.md)
- [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)
