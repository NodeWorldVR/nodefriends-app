# Périmètre du MVP NodeFriends

[Sommaire produit](README.md) · [Arbitrages](arbitrages.md) · [Recette](recette-transversale.md)

**Statut :** implémentation vérifiée en local sur `implementation/nodefriends`. Ce périmètre ne vaut pas ouverture de la bêta. Voir le [bilan de recette locale](recette-mvp-local.md) et les [arbitrages](arbitrages.md).

## Ce que la version publique doit permettre

Un membre arrive depuis l’accueil, accède à son compte, trouve au moins un contact, publie un contenu avec une audience compréhensible, consulte ou échange autour d’une publication, puis sait réagir à un abus. Le MVP ne juge pas la réussite par le nombre d’écrans reproduits : un autre compte doit pouvoir vérifier l’effet réel d’une relation et d’un changement d’audience.

## Périmètre et progression

| Domaine | Premier parcours testable en bêta fermée | Fonctionnement du MVP | Hors lancement ou reste à valider |
| --- | --- | --- | --- |
| Accès et identité | Accueil, invitation indépendante du jeu VR et SSO à recetter pour deux types de compte | Compte commun, déconnexion limitée à NodeFriends ; mini-profil public avec nom affiché, pseudo et avatar | Recette réelle de la connexion commune et du renouvellement ; liste bêta par identifiant NodeWorld |
| Relations et confidentialité | Deux comptes, amitié et retrait d’accès | Audience initiale Amis et préférence Amis/Public pour les nouveaux posts personnels ; Public lisible sans compte ; blocage partagé avec historique en lecture seule | Indexation et aperçus externes ; recette réelle du blocage partagé |
| Publications | Texte, carrousel photo, audience et détail | Photos, musique, vidéos classiques et Shorts selon les [formats et limites validés](../adrs/adr-020-medias-du-mvp.md), plus le parcours de publication et d’interaction | Validation du stockage objet réel et des tailles lourdes ; pas de réencodage audio/vidéo |
| Fil et découverte | Fil chronologique par droits et format | Classique, Galerie et Shorts : posts propres, amis, comptes dont l’abonnement est accepté et groupes rejoints, du plus récent au plus ancien | Mise en avant des contenus regardés et centres d’intérêt quand assez de données ; pas de masquage |
| Groupes | Fixtures de groupe pour vérifier au moins membre / non-membre | Groupes ouverts à adhésion directe et privés sur demande/invitation ; membres seuls publient | Recette réelle des droits et des invitations ; les membres connectés peuvent lire les groupes ouverts sans y adhérer |
| Messagerie | Vérification du même historique dans Messenger et NodeFriends | API et WebSocket existants, mêmes règles (amis directs, demandes entre non-amis, blocage) | Détails d’intégration et parité des interfaces |
| Notifications et réglages | Réglages minimum de confidentialité et un signal utile | Centre d’alertes interne, six catégories par compte, thèmes et confort synchronisés | E-mails et notifications navigateur hors lancement |
| Sécurité produit | Parcours signaler, bloquer et vérifier le retrait | Modération humaine et recours simple ; groupes et équipe NodeFriends dans leurs périmètres séparés | Recette réelle et exploitation ; recours ouvert pendant 30 jours |
| Données et IA | Vérifier le cycle de compte sans dépendance IA | ZIP privé disponible 24 h, avec repli signalé si Messenger est indisponible ; fermeture NodeFriends réversible pendant 30 jours. Compte NodeWorld et historique Messenger inchangés. Pas de réglage IA. | Afficher le réglage lorsque l’affinage local facultatif est prêt dans les trois modes |

**À ne pas confondre :** une bêta texte/photo ne remplace pas le design validé pour le produit. Elle sert à vérifier les droits et tout le parcours publication → lecture → interaction avant de gérer d’autres médias. Shorts, les groupes et la réutilisation de la messagerie font partie du MVP ; le séquencement de tests ne les retire pas du périmètre.

## Ordre de mise en œuvre initial

1. **Cadrer les droits.** Audiences par surface, départ d’un groupe, blocage et contacts autorisés. La vérification réelle du SSO reste à faire ; staging reporté.
2. **Fermer la boucle sociale.** Un compte, une relation, une publication texte/photo, accès d’un lecteur ou refus, commentaire, retrait. Vérifier la boucle sur PC et mobile.
3. **Brancher les usages majeurs.** Musique, vidéo, Shorts, recherche, groupes, messagerie et notifications internes. Vérifier qu’aucun nouveau point d’entrée ne contourne l’audience.
4. **Préparer l’ouverture.** Modération humaine, signalements, droits sur les données, parcours d’erreur et accessibilité ; arrêter la liste des fonctions effectivement disponibles dans le guide.

## Conditions de recette avant ouverture

- Chaque parcours MVP possède au moins un essai positif et un essai négatif, avec deux comptes distincts quand l’audience intervient.
- La création, le retrait et la lecture d’une publication ont été exercés sur PC et mobile.
- Aucun post privé, profil masqué, extrait d’alerte, média ni conversation ne reste accessible par un chemin secondaire à un lecteur non autorisé dans la recette.
- Une personne habilitée peut traiter un signalement depuis sa réception jusqu’au résultat ; le membre peut reconnaître le résultat de son propre signalement selon la politique retenue.
- Les limites de la première version sont dites sans ambiguïté ; les choix non arbitrés ne se retrouvent pas annoncés comme acquis.
