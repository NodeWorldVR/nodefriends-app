# SPEC-11 — Paramètres : Compte

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Rassembler les informations et actions relatives au compte.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-11.1** — La maquette montre l’adresse e-mail, le nom d’utilisateur, le mot de passe, l’authentification à deux facteurs et les sessions actives.
- **EF-11.2** — Le téléchargement des données et la fermeture du compte apparaissent dans une section distincte. L’export des données NodeFriends est possible avant fermeture. La fermeture est annulable pendant 30 jours et n’affecte ni le compte NodeWorld VR ni l’historique partagé Messenger.

- **EF-11.3** — **Confirmé.** Un réglage NodeFriends de lecture automatique vidéo et son pour les Shorts est proposé dans Compte, activé par défaut. Voir [SPEC-36](spec-36-shorts-lecture-et-publication.md).

- **EF-11.4** — **Confirmé.** Dans Paramètres → Compte, le titulaire peut voir ses sessions NodeFriends actives, reconnaître la session en cours et fermer une autre session. L’action ne touche ni sa session en cours, ni ses sessions NodeWorld VR. Le mot de passe et la double authentification restent gérés par NodeWorld VR.

## Parcours principaux

1. Le membre ouvre Paramètres puis Compte et repère l’action voulue, sans modifier les données en parcourant la page.

## États et cas limites

- Les écrans de modification, de confirmation et de résultat ne sont pas validés. À concevoir aussi : opération refusée ou erreur.

## Critères d’acceptation

- [ ] **CA-11.1** — Le mot de passe n’est pas affiché en clair.
- [ ] **CA-11.2** — Quand le membre ouvre « Compte », alors aucune fermeture n’est déclenchée. Avant confirmation, l’écran indique le retrait du profil, des posts et des commentaires ainsi que le délai d’annulation.

- [x] **CA-11.3** — Seul le titulaire peut voir ou fermer ses autres sessions NodeFriends ; une session fermée perd l’accès aux pages privées et aux événements directs. La session en cours et les autres comptes restent inchangés. [Recette locale](../../tests/e2e-db/session-management.spec.ts).

## Points à valider

- Modalités d’export, de fermeture et d’annulation dans le délai ; options de session et de second facteur relevant du compte commun.


## Références

- [Sommaire des spécifications](README.md)
- [Paramètres Compte](../maquettes/NodeFriends-parametres-compte.webp)
- [Complément : SPEC-16 · Inscription et accès](spec-16-inscription-et-acces.md)
- [Complément : SPEC-17 · Cycle de vie du compte](spec-17-cycle-de-vie-compte.md)
- [Complément : SPEC-33 — Données personnelles et portabilité](spec-33-donnees-et-portabilite.md)
- [ADR-019 — Fermeture et bêta](../adrs/adr-019-fermeture-et-beta.md)
