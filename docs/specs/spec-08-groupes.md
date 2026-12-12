# SPEC-08 — Groupes

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Voir ses groupes, en découvrir et identifier les invitations en attente.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-08.1** — Afficher « Mes groupes » et « Découvrir », la recherche de groupe et une entrée pour les invitations.
- **EF-08.2** — L’écran montre un raccourci de création ; les détails de création, de gestion et d’adhésion ne sont pas encore maquettés.
- **EF-08.3** — **Confirmé.** Au MVP, un groupe ouvert s’intègre directement ; un groupe privé se rejoint sur demande ou invitation. Le groupe privé est découvrable sans exposer ses posts ; seuls ses membres les lisent. Dans les deux types, seuls les membres publient et les responsables gèrent les admissions.

- **EF-08.4** — **Confirmé.** Tout membre admis à la bêta peut créer un groupe et en devient responsable. Le nom et le type Ouvert/Privé sont obligatoires. La description et la couverture sont facultatives. En l’absence de couverture, afficher l’image neutre.
- **EF-08.5** — **Confirmé.** Les publications d’un groupe ouvert sont lisibles par tous les membres NodeFriends connectés, même sans adhésion. Un visiteur déconnecté n’y a pas accès. Il faut être membre du groupe pour y publier et retrouver ses posts dans son fil.

- **EF-08.6** — **Confirmé.** Le responsable d’un groupe privé peut inviter nominativement un membre NodeFriends en collant son lien de profil NodeWorld, même hors amis. Le destinataire accepte ou refuse depuis Groupes → Invitations. Le responsable peut aussi créer et révoquer un lien d’invitation à usage unique, valable sept jours ; il ne donne accès qu’après acceptation explicite par un membre NodeFriends connecté.

## Interface et vérification

Placer les invitations et leur nombre près des onglets avant la liste. Nommer les actions « Ouvrir [groupe] ». En découverte, associer Ouvert à Rejoindre, Privé à Demander puis Demande en attente.

**Contrôle complémentaire · EF-08.1 · CA-08.2** — Avec trente groupes, trouver une invitation sans parcourir la liste. Une demande en attente ne donne aucun aperçu privé.

[Maquette de travail](../maquettes/parcours.html#groupes) · [T-08.02](../taches/t-08-02-integrer-la-recherche-et-la-liste-des-invitations.md) · [CT-08.2](../qualite/cas-de-test/ct-08-groupes.md#ct-08-2) · [E2E-13](../qualite/e2e/e2e-13.md)

## Parcours principaux

1. Le membre change de vue, recherche un groupe et identifie les invitations en attente.
2. Le membre repère le point d’entrée pour créer un groupe ou traiter ses invitations.

## États et cas limites

- À concevoir : aucun groupe, recherche sans résultat, aucune invitation et groupe inaccessible.

## Critères d’acceptation

- [ ] **CA-08.1** — Les deux vues Groupes sont distinctes et ne deviennent pas des onglets du Fil d’actualité.
- [ ] **CA-08.2** — Les invitations sont distinguées de la liste des groupes.

## Points à valider

- Droits complémentaires des responsables, écrans complémentaires.


## Références

- [Sommaire des spécifications](README.md)
- [Groupes PC](../maquettes/NodeFriends-groupes-pc-menu-pleine-hauteur.webp)
- [Complément : SPEC-26 — Groupes, adhésion et rôles](spec-26-groupes-adhesion-et-roles.md)
- [Complément : SPEC-38 — Rôles, exploitation et suivi des actions sensibles](spec-38-roles-et-exploitation.md)
- [ADR-018 — Groupes et modération](../adrs/adr-018-groupes-et-moderation.md)
