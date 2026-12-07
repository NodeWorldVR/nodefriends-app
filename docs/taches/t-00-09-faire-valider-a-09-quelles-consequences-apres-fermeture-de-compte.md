# T-00.09 — Faire valider A-09 : Quelles conséquences après fermeture de compte

- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Quelles conséquences après fermeture de compte ?

## Périmètre validé

Permettre l’export des données NodeFriends avant la fermeture. À la fermeture, couper l’accès NodeFriends et retirer profil, posts et commentaires de l’affichage. La personne dispose de **30 jours pour annuler** avant fermeture définitive. Le compte NodeWorld VR et l’historique partagé Messenger restent intacts.

## Suite et périmètre non décidé

Format et contenu de l’export, modalité pratique d’annulation, conservation et effacement physique ne sont pas fixés.

## Vérification de clôture

- [x] Choix de Nicolas et périmètre documentés.
- [x] Points non validés explicitement distingués.

## Recette à préparer (pas exécutée)

- [ ] Après confirmation, profil/posts/commentaires ne sont plus affichés et l’accès NodeFriends est coupé ; vérifier la possibilité d’annuler dans le délai et la préservation des deux autres services.

[ADR-019](../adrs/adr-019-fermeture-et-beta.md)

## Fonctionnalités concernées

- [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
