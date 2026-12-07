# Stratégie · Environnements et données

[Sommaire](README.md) · [E2E](../e2e/README.md)

## Environnements

| Environnement | Utilisation | Ce qui reste à prouver |
| --- | --- | --- |
| Local ou test isolé | Règles, composants, états d’erreur contrôlés, données répétables | Pas de conclusion sur les services NodeWorld réels ni sur l’éligibilité physique |
| Intégration isolée | Persistance, stockage média de test, séparation des comptes et droit sur nouvelles lectures | La parité avec le fournisseur réel dépend de son choix futur |
| Staging NodeFriends / NodeWorld | SSO réel e-mail puis Discord, déconnexion limitée, invitation bêta, compatibilité REST/WebSocket Messenger | Ne pas conclure de staging à la production sans autre vérification ; utiliser uniquement des comptes fictifs autorisés |
| Appareil compatible et appareil non compatible | Recette UI PC et mobile, interactions tactiles / clavier ; IA réelle seulement dans le lot requis | Aucun périmètre navigateur ou OS complet n’est arrêté ici |

## Acteurs de référence

| Identité fictive | Rôle du jeu de données |
| --- | --- |
| Camille | Autrice d’un carrousel, d’un post Amis et d’un post Public |
| Lucas | Ami confirmé, titulaire d’un accès qui peut être retiré |
| Maya | Non-amie, demande en attente ou ancien contact selon le cas |
| Visiteur | Profil navigateur neuf, sans compte ni cache précédent |
| Responsable G1 | Responsable d’un groupe uniquement, non habilité dans G2 |
| Équipe NodeFriends | Modération de plateforme sur dossiers fictifs |
| Invité VR en attente | Éligible à NodeFriends en bêta, sans accès supplémentaire au jeu |
| Compte témoin | Éligible au jeu, mais sans invitation NodeFriends pour le test de séparation |

## Corpus reproductible et hygiène

- Utiliser des médias synthétiques sans données personnelles, marqués par domaine et essai, et préparer des posts d’anciennetés distinctes. Enregistrer format observé, taille en octets, durée mesurée et dimensions dans le manifeste du corpus.
- Dans les scénarios multi-comptes, séparer sessions, navigateur et caches. Pour les rejets de médias, conserver un témoin admissible ; pour une vidéo, relever si la zone recherchée exige réellement de nouvelles données.
- Préparer les dossiers de test fermés au bon âge ou utiliser un contrôle de temps strictement isolé. Ne jamais fermer ni suspendre un compte réel.
- Ne pas réutiliser de production pour envoyer des notifications, simuler une coupure, tester un parcours destructif ou effectuer une charge. Ne pas conserver d’identifiant de session, lien d’export, jeton ou corps de message dans une preuve partagée.
- Noter les permissions et états initiaux. Consigner ce qui est remis à zéro ; si les données ne peuvent pas être préparées, noter « bloqué » plutôt que « réussi ».
