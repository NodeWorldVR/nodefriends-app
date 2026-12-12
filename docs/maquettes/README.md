# Maquettes NodeFriends

## Parcours corrigés · 11 décembre 2026

Ouvrir [parcours.html](parcours.html#index) dans un navigateur. Les liens permettent de parcourir les états et les volets se déplient. Les données, dates et opérations sont fictives. Les écrans illustrent les changements ciblés et ne reproduisent pas tous les champs du produit.

- [Bêta et accès](parcours.html#accueil) · [Fil vide](parcours.html#fil) · [Publication](parcours.html#creer) · [Shorts](parcours.html#shorts)
- [Contacts](parcours.html#amis) · [Groupes](parcours.html#groupes) · [Messagerie](parcours.html#messages) · [Modération](parcours.html#signaler)
- [Fermeture](parcours.html#compte) · [Confidentialité](parcours.html#confidentialite) · [Affichage](parcours.html#apparence) · [IA après le MVP](parcours.html#ia)

Pour intégrer les écrans, appliquer les [spécifications corrigées](../specs/README.md) et les [ADR](../adrs/README.md) en priorité sur les anciens libellés, commandes et états des WebP. En particulier, les visuels 13 à 16 montrent une rubrique IA qui doit rester absente au lancement. Les visuels 13 et 14 ne font plus référence pour la fermeture et les règles de contact.

## Maquettes validées d’origine

[Sommaire de la documentation](../README.md)

Les 26 visuels approuvés ci-dessous servent de référence graphique. Certains n’existent qu’en PC ; Shorts montre PC et mobile dans un même fichier. Les images WebP sont des maquettes, pas des écrans d’une application en ligne. Les noms, lieux et contenus visibles sont des exemples. Avant de republier ces visuels ou de réutiliser leurs médias dans le produit, vérifier leurs conditions d’usage.

1. [Accueil public PC](NodeFriends-bureau-public-medias.webp)
2. [Accueil public mobile](NodeFriends-mobile-public-medias.webp)
3. [Classique PC](NodeFriends-classique-pc-menu-pleine-hauteur.webp)
4. [Galerie PC](NodeFriends-galerie-pc-menu-pleine-hauteur.webp)
5. [Réaction en cours PC](NodeFriends-reaction-pc-menu-pleine-hauteur.webp)
6. [Classique mobile](NodeFriends-fil-actualite-classique-mobile.webp)
7. [Galerie mobile](NodeFriends-fil-actualite-galerie-mobile.webp)
8. [Shorts PC et mobile](NodeFriends-fil-shorts.webp)
9. [Groupes PC](NodeFriends-groupes-pc-menu-pleine-hauteur.webp)
10. [Amis PC](NodeFriends-amis-pc-menu-pleine-hauteur.webp)
11. [Messagerie PC](NodeFriends-messagerie-pc-menu-pleine-hauteur.webp)
12. [Profil PC](NodeFriends-profil.webp)
13. [Paramètres Compte](NodeFriends-parametres-compte.webp)
14. [Paramètres Confidentialité](NodeFriends-parametres-confidentialite.webp)
15. [Paramètres Notifications](NodeFriends-parametres-notifications.webp)
16. [Paramètres Apparence](NodeFriends-parametres-apparence.webp)
17. [Intelligence artificielle : compatible](NodeFriends-parametres-compatible-accordeon.webp)
18. [Intelligence artificielle : indisponible](NodeFriends-parametres-non-compatible-final.webp)

Ces deux maquettes IA s’appliquent après le lancement, une fois l’affinage local prêt dans les trois modes du Fil d’actualité. Elles ne décrivent pas le menu du MVP chronologique.

19. [Créer une publication PC](NodeFriends-creer-une-publication-pc.webp)
20. [Détail d’une publication PC](NodeFriends-detail-publication-pc.webp)
21. [Créer une publication mobile](NodeFriends-creer-une-publication-mobile.webp)
22. [Détail d’une publication mobile](NodeFriends-detail-publication-mobile.webp)

23. [Recherche globale PC](NodeFriends-recherche-PC.webp)
24. [Recherche globale mobile](NodeFriends-recherche-mobile.webp)

Les maquettes de recherche ont été validées le 9 décembre 2026 ; elles illustrent l’onglet Publications avec des données fictives.

25. [Apparence en thème clair PC](NodeFriends-apparence-claire-PC.webp)
26. [Apparence en thème clair mobile](NodeFriends-apparence-claire-mobile.webp)

## Recette par composant

- Le menu latéral est visible sur ordinateur jusqu’en bas de l’écran ; la navigation fixe du bas est réservée au mobile. Sur mobile, le menu d’actions donne aussi accès aux réglages et aux publications enregistrées.
- Le fil Classique et le détail connecté partagent la présentation de l’auteur et des interactions. Le carrousel n’apparaît que si la publication contient des médias ; le détail conserve l’image entière. Galerie conserve une tuile par publication. Shorts conserve son lecteur vertical et les commandes natives pour la lecture et les sous-titres.
- Les lignes Groupes, Amis et Messagerie sont à vérifier avec plusieurs entrées et avec les états vides. En l’absence de photo ou de couverture, vérifier le visuel neutre. Ne pas ajouter de commande d’appel fictive à la Messagerie.
- Dans le composeur, vérifier les filtres par format, les vignettes dans l’ordre choisi, la réorganisation au clavier et les deux actions près de la navigation du bas, y compris à 320 px avec le texte agrandi.
- Vérifier les interrupteurs de notifications, la confirmation d’enregistrement et le retour d’erreur. Les réglages propres au compte NodeWorld VR et les canaux exclus du MVP ne sont pas ajoutés pour reproduire une maquette. L’accordéon IA reste fermé par défaut si le navigateur est compatible, ouvert sinon, sans badge.

[Recette détaillée d’Amis, Messagerie et Profil](recette-amis-messagerie-profil.md).
