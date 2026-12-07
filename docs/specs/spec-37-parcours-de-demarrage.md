# SPEC-37 — Première utilisation et démarrage à vide

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Rendre l’arrivée d’un nouveau membre compréhensible même sans réseau ni contenu.

## Acteurs et préconditions

Visiteur se rendant à l’inscription ; nouveau membre ; membre qui revient après avoir ignoré une étape.

## Exigences fonctionnelles

- **EF-37.1** — **Confirmé.** L’accueil public possède un bouton de création de compte ; les références visuelles des écrans d’inscription et de connexion existent sur NodeWorld VR.
- **EF-37.2** — **Proposition MVP.** Le membre peut accéder à un premier fil utile même sans amis ni groupes. Présenter des entrées vers ses premières actions autorisées, par exemple créer un post ou chercher une personne.
- **EF-37.3** — **Proposition MVP.** Ne pas bloquer l’usage du réseau derrière une permission navigateur facultative, un import de contacts ou le téléchargement du modèle IA.
- **EF-37.4** — **Proposition après MVP.** Un accompagnement ou des suggestions personnalisées peuvent être étudiés ; pas d’import de carnet ni de recommandations imposées.

## Parcours principaux

1. Accéder depuis l’accueil à la création de compte, terminer le parcours d’identité une fois défini et arriver à une destination claire.
2. Partir d’un compte sans amis ni publications, revenir du compositeur ou d’une recherche et identifier la prochaine action.
3. Ignorer les réglages optionnels puis reprendre plus tard depuis Paramètres.

## États et cas limites

- Ne pas montrer une erreur réseau comme le premier état vide d’un compte.
- Si une étape d’accès nécessite une action supplémentaire, le membre doit savoir quoi faire sans être renvoyé en boucle (proposition).
- Aucun choix sur données importées, profils recommandés ou vue initiale par défaut.

## Critères d’acceptation

- [ ] **CA-37.1** — Étant donné un compte sans publications, amis ni groupes, quand son premier fil s’ouvre, alors l’état vide indique comment démarrer sans afficher des données fictives (proposition).
- [ ] **CA-37.2** — Étant donné que le membre ignore la permission navigateur, quand il continue, alors il peut lire le réseau sans l’activer (proposition).
- [ ] **CA-37.3** — Étant donné un appareil incompatible avec l’IA, quand un membre rejoint NodeFriends, alors la première utilisation n’exige pas le modèle.
- [ ] **CA-37.4** — Étant donné que l’étape d’accès n’est pas terminée, quand le membre revient, alors le parcours ne l’affiche pas comme déjà connecté (proposition).

## Points à valider

- Destination après inscription, étape de pseudo obligatoire ou non, contenu ou suggestions proposés pour le démarrage, accès invité éventuel.

## Références

- [Sommaire des spécifications](README.md)
- [SPEC-01 : accueil public](spec-01-accueil-public.md)
- [SPEC-15 : parametres ia locale](spec-15-parametres-ia-locale.md)
- [SPEC-16 : inscription et acces](spec-16-inscription-et-acces.md)
- [SPEC-24 : recherche et decouverte](spec-24-recherche-et-decouverte.md)
