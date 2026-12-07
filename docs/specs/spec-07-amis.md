# SPEC-07 — Amis

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Consulter les demandes d’amis et retrouver ses contacts.

## Acteurs et préconditions

- Membre connecté ; demandeur et destinataire.

## Exigences fonctionnelles

- **EF-07.1** — Séparer « Demandes d’amis » et « Mes amis ». Les demandes visibles proposent « Accepter » ou « Refuser ».
- **EF-07.2** — Distinguer la recherche de personnes et la recherche dans la liste de ses amis. Un contact peut présenter un raccourci « Message ».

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
