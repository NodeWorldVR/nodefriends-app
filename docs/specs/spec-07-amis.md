# SPEC-07 — Amis

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Consulter les demandes d’amis et retrouver ses contacts.

## Acteurs et préconditions

- Membre connecté ; demandeur et destinataire.

## Exigences fonctionnelles

- **EF-07.1** — Séparer « Demandes d’amis » et « Mes amis ». Les demandes visibles proposent « Accepter » ou « Refuser ».
- **EF-07.2** — Distinguer la recherche de personnes et la recherche dans la liste de ses amis. Un contact peut présenter un raccourci « Message ».

## Interface et vérification

Distinguer « Trouver des personnes » et « Filtrer mes amis » avec des libellés persistants. Indiquer le périmètre dans chaque résultat vide, y compris en présence de la recherche globale.

**Contrôle complémentaire · EF-07.2 · CA-07.2** — Chercher un non-ami avec le filtre local puis depuis la recherche de personnes. Le premier résultat vide ne prétend pas que la personne est absente du réseau.

[Maquette de travail](../maquettes/parcours.html#amis) · [T-07.02](../taches/t-07-02-afficher-et-filtrer-la-liste-damis.md) · [CT-07.2](../qualite/cas-de-test/ct-07-amis.md#ct-07-2) · [E2E-24](../qualite/e2e/e2e-24.md)

## Parcours principaux

1. Le membre consulte une demande, choisit Accepter ou Refuser, puis retrouve son état mis à jour.
2. Le membre filtre sa liste et ouvre la conversation depuis le raccourci Message.

## États et cas limites

- À concevoir : liste vide, demande traitée depuis un autre écran, recherche sans résultat, accès à la messagerie refusé par les réglages.
- Le détail du profil d’un tiers n’est pas maquetté.

## Critères d’acceptation

- [ ] **CA-07.1** — Une demande refusée n’ajoute pas le demandeur à « Mes amis » ; une demande acceptée n’est plus en attente.
- [ ] **CA-07.2** — La recherche d’un ami ne montre pas des personnes absentes de la liste des amis.

## Points à valider

- Demande sortante, retrait d’ami, règle exacte des suggestions et écran du profil d’un tiers.

## Références

- [Sommaire des spécifications](README.md)
- [Amis PC](../maquettes/NodeFriends-amis-pc-menu-pleine-hauteur.webp)
- [Complément : SPEC-19 · Relations et invitations entre membres](spec-19-relations-et-invitations.md)
- [Complément : SPEC-21 · Blocage et masquage](spec-21-blocage-et-masquage.md)
