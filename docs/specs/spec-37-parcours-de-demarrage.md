# SPEC-37 — Première utilisation et démarrage à vide

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Rendre l’arrivée d’un nouveau membre compréhensible même sans réseau ni contenu.

## Acteurs et préconditions

Visiteur se rendant à l’inscription ; nouveau membre ; membre qui revient après avoir ignoré une étape.

## Exigences fonctionnelles

- **EF-37.1** — **Confirmé.** L’accueil public possède un bouton de création de compte ; les références visuelles des écrans d’inscription et de connexion existent sur NodeWorld VR.
- **EF-37.2** — **Confirmé.** La première connexion membre ouvre un écran de bienvenue séparé avec **Aller au fil d’actualité**. Si un lien a été demandé et reste autorisé, proposer aussi **Reprendre le lien**. Les connexions suivantes ouvrent directement le lien autorisé, sinon le fil.
- **EF-37.3** — **Vérifié en local.** La bienvenue et les trois modes du fil restent utilisables sans permission navigateur, import de contacts ni modèle IA.
- **EF-37.4** — **Proposition après MVP.** Un accompagnement ou des suggestions personnalisées peuvent être étudiés ; pas d’import de carnet ni de recommandations imposées.
- **EF-37.5** — **Confirmé.** Première ouverture en bêta sur invitation NodeFriends. Un compte commun en liste d’attente pour le jeu peut entrer s’il est invité à NodeFriends. L’invitation n’ouvre pas le jeu ; un compte non invité ne devient pas bêta-testeur à la seule création du compte commun.

## Interface et vérification

Pour un premier fil réellement vide, proposer « Rien dans ton fil pour le moment », puis Créer une publication, Trouver des personnes et Découvrir des groupes. Si seul un format manque, proposer le retour à Classique.

**Contrôle complémentaire · EF-37.2 · CA-37.1** — Sans ami ni groupe, accéder à la création sans autorisation facultative. Une panne propose Réessayer et ne déclenche ni cet accueil ni un remplissage hors réseau.

[Maquette de travail](../maquettes/parcours.html#fil) · [T-37.02](../taches/t-37-02-concevoir-un-demarrage-utile-sans-amis-ni-publications.md) · [CT-37.1](../qualite/cas-de-test/ct-37-parcours-de-demarrage.md#ct-37-1) · [E2E-23](../qualite/e2e/e2e-23.md)

## Parcours principaux

1. Accéder depuis l’accueil à la création de compte, utiliser le compte commun puis faire contrôler l’invitation NodeFriends ; celle-ci est distincte de l’admission au jeu.
2. Entrer depuis l’accueil ou un lien : l’écran de bienvenue n’est attribué qu’à la première session membre. Continuer vers le fil ou reprendre le lien autorisé.
3. Ignorer les réglages optionnels puis reprendre plus tard depuis Paramètres.

## États et cas limites

- Ne pas montrer une erreur réseau comme le premier état vide d’un compte.
- Si une étape d’accès nécessite une action supplémentaire, le membre doit savoir quoi faire sans être renvoyé en boucle (proposition).
- Lorsque le lien n’est plus autorisé, seul le fil est proposé ; une révocation entre l’affichage et le clic renvoie également au fil.
- Aucune recommandation forcée ni import de contacts. Le fil reste distinct de l’accueil ponctuel.

## Critères d’acceptation

- [x] **CA-37.1** — Étant donné un membre invité sans publications, amis ni groupes, sa première connexion ouvre la bienvenue sans données fictives ; il peut ouvrir le fil ou reprendre un lien autorisé. Recette locale : deux sessions distinctes ne montrent pas deux fois la bienvenue.
- [x] **CA-37.2** — Étant donné que le membre ignore la permission navigateur, quand il continue, alors il peut lire le réseau sans l’activer (simulation Chromium).
- [x] **CA-37.3** — Étant donné un appareil incompatible avec l’IA, quand un membre rejoint NodeFriends, alors la première utilisation n’exige pas le modèle.
- [ ] **CA-37.4** — Étant donné que l’étape d’accès n’est pas terminée, quand le membre revient, alors le parcours ne l’affiche pas comme déjà connecté (proposition).
- [ ] **CA-37.5** — Étant donné un compte encore en attente du jeu, quand il reçoit l’invitation et ouvre NodeFriends, alors il peut entrer dans la bêta sans être admis au jeu.
- [ ] **CA-37.6** — Étant donné un compte identifié mais sans invitation NodeFriends, quand il tente d’entrer dans la partie membre pendant la bêta, alors cette partie ne s’ouvre pas, même s’il est admis au jeu.

## Points à valider

- Modalités d’assistance, étape de pseudo et ressources complémentaires du démarrage.
- Calendrier d’ouverture au-delà de la bêta et découverte par les visiteurs ; lire un post Public par lien n’équivaut pas à l’accès membre.


## Références

- [Sommaire des spécifications](README.md)
- [SPEC-01 : accueil public](spec-01-accueil-public.md)
- [SPEC-15 : parametres ia locale](spec-15-parametres-ia-locale.md)
- [SPEC-16 : inscription et acces](spec-16-inscription-et-acces.md)
- [SPEC-24 : recherche et decouverte](spec-24-recherche-et-decouverte.md)
- [ADR-019 — Fermeture et bêta](../adrs/adr-019-fermeture-et-beta.md)
