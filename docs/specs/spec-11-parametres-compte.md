# SPEC-11 — Paramètres : Compte

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Rassembler les informations et actions relatives au compte.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-11.1** — La maquette montre l’adresse e-mail, le nom d’utilisateur, le mot de passe, l’authentification à deux facteurs et les sessions actives.
- **EF-11.2** — Le téléchargement des données et la suppression du compte apparaissent dans une section distincte. La suppression est présentée comme définitive.

## Parcours principaux

1. Le membre ouvre Paramètres puis Compte et repère l’action voulue, sans modifier les données en parcourant la page.

## États et cas limites

- Les écrans de modification, de confirmation et de résultat ne sont pas validés. À concevoir aussi : opération refusée ou erreur.

## Critères d’acceptation

- [ ] **CA-11.1** — Le mot de passe n’est pas affiché en clair.
- [ ] **CA-11.2** — La suppression n’est pas déclenchée par la seule ouverture de Compte ; la conséquence définitive est indiquée.

## Points à valider

- Type d’authentification, gestion des sessions, options du second facteur, modalités d’export et de suppression.

## Références

- [Sommaire des spécifications](README.md)
- [Paramètres Compte](../maquettes/NodeFriends-parametres-compte.webp)
- [Complément : SPEC-16 · Inscription et accès](spec-16-inscription-et-acces.md)
- [Complément : SPEC-17 · Cycle de vie du compte](spec-17-cycle-de-vie-compte.md)
- [Complément : SPEC-33 — Données personnelles et portabilité](spec-33-donnees-et-portabilite.md)
