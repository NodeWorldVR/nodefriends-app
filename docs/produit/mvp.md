# MVP proposé

[Sommaire produit](README.md) · [Arbitrages](arbitrages.md) · [Recette](recette-transversale.md)

**Statut : proposition de découpage, pas un engagement de livraison.**

## Ce que la version publique doit permettre

Un membre arrive depuis l’accueil, accède à son compte, trouve au moins un contact, publie un contenu avec une audience compréhensible, consulte ou échange autour d’une publication, puis sait réagir à un abus. Le MVP ne juge pas la réussite par le nombre d’écrans reproduits : un autre compte doit pouvoir vérifier l’effet réel d’une relation et d’un changement d’audience.

## Périmètre et progression

| Domaine | Premier parcours testable en bêta fermée | MVP public proposé | Après le MVP ou à décider |
| --- | --- | --- | --- |
| Accès et identité | Accueil, deux parcours de SSO en staging et profil personnel | Compte commun géré par NodeWorld VR, SSO sans ressaisie et déconnexion limitée à NodeFriends | Admission distincte éventuelle, partage de données sociales, fermeture et effets de la déconnexion depuis NodeWorld VR à arbitrer |
| Relations et confidentialité | Deux comptes, demande puis acceptation, vérification hors audience | Demandes, amitié, profil d’un tiers, contrôles d’audience et blocage opérationnel | Masquage fin, suggestions et éventuel abonnement indépendant |
| Publications | Texte, carrousel photo, audience, détail et premier commentaire | Brouillon, correction et retrait simples ; photos, musique et vidéo selon limites validées ; réactions, commentaires et partage par lien selon droits | Planification, remplacements complexes, citations et fonctions de conversation étendues |
| Fil et découverte | Classique et Galerie sur des données de test, aucune exposition hors audience | Les trois modes approuvés : Classique, Galerie et Shorts ; recherche ciblant les éléments visibles | Personnalisation avancée, tendances et classement à arbitrer ; pas de quatrième mode implicite |
| Groupes | Fixtures de groupe pour vérifier au moins membre / non-membre | Consultations « Mes groupes » / « Découvrir », adhésion ou invitation et groupe de base selon les règles à valider | Rôles détaillés, gestion avancée et découverte enrichie |
| Messagerie | Conversation texte de test avec contrôle des droits | Conversations individuelles et notification interne de base selon la politique de contact | Pièces jointes, appels, discussions collectives et indicateurs avancés |
| Notifications et réglages | Réglages minimum de confidentialité et un signal utile | Centre d’alertes interne, choix essentiels, apparence et confort à cadrer | Récapitulatif e-mail et notifications navigateur à prioriser ; leur présence en maquette ne fixe pas le lot |
| Sécurité produit | Parcours signaler, bloquer et vérifier le retrait sur les comptes de test | Réception et traitement de signalements, limitations contre les abus, suivi accessible aux personnes habilitées | Automatisation, parcours de recours approfondi et délégation avancée ; définir les moyens humains avant l’ouverture |
| Données et IA | Tester l’accès et le cycle de compte, sans dépendance IA | Prévoir les parcours de données nécessaires à l’ouverture ; arbitrer avant lancement leurs règles et le périmètre IA | L’IA reste strictement locale si activée ; usages non choisis, candidat à un lot séparé |

**À ne pas confondre :** une bêta texte/photo ne remplace pas le design validé pour le produit. Elle sert à vérifier les droits et tout le parcours publication → lecture → interaction avant de gérer d’autres médias. Mettre Shorts, les groupes ou la messagerie après le MVP public serait un choix de périmètre à faire valider, pas une suppression implicite.

## Ordre de travail proposé

1. **Décider le sens des droits.** Vérification du SSO en staging, audiences par surface, départ d’un groupe, blocage et contacts autorisés.
2. **Fermer la boucle sociale.** Un compte, une relation, une publication texte/photo, accès d’un lecteur ou refus, commentaire, retrait. Vérifier la boucle sur PC et mobile.
3. **Brancher les usages majeurs.** Musique, vidéo, Shorts, recherche, groupes, messagerie et notifications internes. Vérifier qu’aucun nouveau point d’entrée ne contourne l’audience.
4. **Préparer l’ouverture.** Modération humaine, signalements, droits sur les données, parcours d’erreur et accessibilité ; arrêter la liste des fonctions effectivement disponibles dans le guide.

## Conditions proposées d’ouverture

- Chaque parcours MVP possède au moins un essai positif et un essai négatif, avec deux comptes distincts quand l’audience intervient.
- La création, le retrait et la lecture d’une publication ont été exercés sur PC et mobile.
- Aucun post privé, profil masqué, extrait d’alerte, média ni conversation ne reste accessible par un chemin secondaire à un lecteur non autorisé dans la recette.
- Une personne habilitée peut traiter un signalement depuis sa réception jusqu’au résultat ; le membre peut reconnaître le résultat de son propre signalement selon la politique retenue.
- Les limites de la première version sont dites sans ambiguïté ; les choix non arbitrés ne se retrouvent pas annoncés comme acquis.
