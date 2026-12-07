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
- **EF-37.5** — **Confirmé.** Première ouverture en bêta sur invitation NodeFriends. Un compte commun en liste d’attente pour le jeu peut entrer s’il est invité à NodeFriends. L’invitation n’ouvre pas le jeu ; un compte non invité ne devient pas bêta-testeur à la seule création du compte commun.

## Parcours principaux

1. Accéder depuis l’accueil à la création de compte, utiliser le compte commun puis faire contrôler l’invitation NodeFriends ; celle-ci est distincte de l’admission au jeu.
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
- [ ] **CA-37.5** — Étant donné un compte encore en attente du jeu, quand il reçoit l’invitation et ouvre NodeFriends, alors il peut entrer dans la bêta sans être admis au jeu.
- [ ] **CA-37.6** — Étant donné un compte identifié mais sans invitation NodeFriends, quand il tente d’entrer dans la partie membre pendant la bêta, alors cette partie ne s’ouvre pas, même s’il est admis au jeu.

## Points à valider

- Modalités d’invitation et d’assistance, destination après inscription, étape de pseudo et ressources du démarrage.
- Calendrier d’ouverture au-delà de la bêta et découverte par les visiteurs ; lire un post Public par lien n’équivaut pas à l’accès membre.


## Références

- [Sommaire des spécifications](README.md)
- [SPEC-01 : accueil public](spec-01-accueil-public.md)
- [SPEC-15 : parametres ia locale](spec-15-parametres-ia-locale.md)
- [SPEC-16 : inscription et acces](spec-16-inscription-et-acces.md)
- [SPEC-24 : recherche et decouverte](spec-24-recherche-et-decouverte.md)
- [ADR-019 — Fermeture et bêta](../adrs/adr-019-fermeture-et-beta.md)
