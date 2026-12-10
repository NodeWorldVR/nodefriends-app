# NodeFriends

> [POC] Réseau social flat associé à nodeworld

NodeFriends est le nom de travail d’un réseau social libre et open source pour partager des textes, des photos, de la musique et des vidéos. Le projet reprend la direction visuelle de NodeWorld VR. Le premier lot contient un accueil SSR et les entrées vers le compte commun NodeWorld VR. Le raccordement SSO est présent sur la branche d’implémentation, avec recette sur un fournisseur synthétique ; la recette réelle en staging reste à faire. L’écran « Amis » utilise l’API NodeWorld. Pendant l’attente VR, les demandes sont conservées dans PostgreSQL NodeFriends, puis reprises à l’ouverture d’Amis dès que NodeWorld autorise l’envoi. Cette intégration reste à vérifier sur le service réel. Les publications personnelles et leurs références de médias sont stockées dans PostgreSQL NodeFriends ; Amis est proposé par défaut, et un post explicitement Public est lisible sans compte. Les choix validés sont consignés dans les [ADR](docs/adrs/README.md).

## Sommaire

- [Documentation](docs/README.md)
- [Cadrage produit et MVP proposé](docs/produit/README.md)
- [Fonctionnalités](docs/fonctionnalites/README.md)
- [Tâches](docs/taches/README.md)
- [Kanban](#kanban-des-tickets)
- [Spécifications fonctionnelles](docs/specs/README.md)
- [Décisions d’architecture (ADR)](docs/adrs/README.md)
- [Guide utilisateur](docs/user-guide/README.md)
- [22 maquettes validées](docs/maquettes/README.md)
- [Exigences et tests](docs/qualite/README.md)

## Essayer la démo NodeWorld VR

Sur un PostgreSQL local dédié, `npm run demo:nodeworld` lance NodeFriends avec trois comptes fictifs (un admin et deux membres), des publications, un groupe et une conversation. Avec `NODEWORLD_DEMO_FRONT_DIR`, le lanceur démarre aussi le vrai front NodeWorld VR et raccorde son formulaire de connexion et le retour OIDC aux services simulés. Aucun service ni compte réel n’est connecté. Voir [le lancement pas à pas](docs/demo-nodeworld.md).

## Lancer le premier lot en local

Avec Node.js 24 LTS et npm :

```sh
npm ci
npm run dev
```

Vérifications : `npm run typecheck`, `npm run test:unit` et `npm run test:e2e`. Pour installer le navigateur de test la première fois : `npx playwright install chromium`. Les E2E démarrent le serveur SSR de test ; ils ne créent pas de compte réel.

### Configuration Cognito de staging (T-16.02)

Le [`.env.local`](.env.local) versionné est un modèle sans valeurs reprenant les noms de l’API NodeWorld VR. Renseigner les valeurs réelles dans le `.env` non versionné pour le travail local, ou dans l’environnement du serveur de staging. Ne pas inscrire d’identifiants sensibles ni de secrets dans `.env.local`.

- Reprendre `COGNITO_REGION`, `COGNITO_USER_POOL_ID` et `COGNITO_DOMAIN` de la configuration de staging concernée.
- Pour `COGNITO_WEB_CLIENT_ID`, utiliser le client Cognito retenu pour NodeFriends. Le nom est identique à celui de l’API ; cela ne change pas l’audience que l’API accepte.
- `COGNITO_ISSUER` et `COGNITO_JWKS_URL` sont des surcharges facultatives pour un fournisseur local de test, pas des valeurs à inventer en staging.
- Renseigner `COGNITO_REDIRECT_URI` avec l’URL HTTPS autorisée et `COGNITO_CLIENT_AUTH_METHOD` avec le mode du client existant (`none`, `client_secret_basic` ou `client_secret_post`). Fournir `COGNITO_CLIENT_SECRET` uniquement côté serveur si ce mode en a besoin. Ne jamais le versionner.
- Renseigner `COGNITO_REFRESH_TOKEN_VALIDITY_SECONDS` selon la durée réelle du client de staging, `NODEFRIENDS_OIDC_TRANSACTION_SECONDS` pour la fenêtre de retour, et `NODEFRIENDS_SESSION_KEY` (32 octets aléatoires encodés en base64url, uniquement dans les secrets serveur). Aucune durée ni clé de repli.
- Le bouton Connexion utilise le flux OIDC serveur lorsqu’il est configuré. Le retour enregistré doit pointer vers une URL HTTPS non déjà utilisée par l’accueil, le fil ou les routes de début et de déconnexion. Sans configuration complète, les liens publics vers le compte NodeWorld restent disponibles.
- Après contrôle de l’invitation, le serveur ouvre le lien interne autorisé ou le fil. Le contenu du fil n’est pas livré avec T-16.02. Les tests synthétiques ne démontrent ni le vrai SSO e-mail ou Discord ni l’audience du jeton acceptée par l’API.

### Base NodeFriends

Utiliser une **base PostgreSQL dédiée à NodeFriends**. Ne jamais pointer les migrations vers la base de `nodeworldvr-api`. Définir `NODEFRIENDS_DATABASE_URL` dans l’environnement, puis lancer `npx prisma migrate deploy`. Le schéma ne contient aucune table de comptes ni de copie de profils : le stockage de session référence un UUID NodeWorld.

La liste bêta `nodefriends_beta_invites` ne contient que des UUID de comptes NodeWorld. Fournir `NODEWORLD_API_URL` côté serveur pour la lecture de `GET /profiles/me`. Le catalogue de profils et l’admission VR restent chez NodeWorld. Un refus de l’API au sujet du jeton ne donne pas accès à la bêta.

Pour la recette PostgreSQL, migrer une base **jetable locale** nommée `nodefriends_test_*`, définir `NODEFRIENDS_TEST_DATABASE_URL` avec son URL, puis lancer `npm run test:e2e:postgres`. Cette suite utilise une base réelle, des sessions de test et un service NodeWorld simulé. OpenSSL est requis pour créer le certificat HTTPS local éphémère du banc de test des amitiés. Ni le déploiement ni le SSO de staging ne sont couverts.

La politique de renouvellement suit Cognito : pas de délai local supposé de 24 h. Les jetons serveur sont chiffrés en base ; aucun jeton Cognito n’est stocké dans un cookie. L’exécution du flux dans le staging réel reste à vérifier.

### Bibliothèque privée de médias (T-04.02)

La bibliothèque contient les photos JPEG/PNG/WebP, la musique et les fichiers vidéo classiques ou Shorts importés par leur propriétaire. Pour l’audio et la vidéo, installer `ffprobe` dans le PATH du serveur. Aucun transcodage ; les profils et limites validés se trouvent dans [ADR-020](docs/adrs/adr-020-medias-du-mvp.md). Les tests Playwright avec PostgreSQL utilisent aussi `ffmpeg` pour leurs médias synthétiques et la vérification des pistes. Un lien de bibliothèque ne fonctionne pas pour un autre membre ni sans compte. Les médias publiés sont diffusés par NodeFriends, qui vérifie les droits à chaque lecture. Un post classique peut contenir 10 photos, une musique et une vidéo ; un Short reste seul et est lisible sur sa page de détail. Les originaux sont privés et intacts ; les copies audio/vidéo perdent les tags descriptifs sans réencodage (`ffmpeg` sur le serveur). La Galerie affiche une tuile par publication, avec son premier média ; le lecteur Shorts plein écran utilise la lecture automatique avec son par défaut (réglable dans Paramètres → Compte). Si le navigateur bloque le son au démarrage, le lecteur signale le passage en muet.

Appliquer les migrations dans la base dédiée NodeFriends et utiliser un bucket **privé** séparé. Renseigner `NODEFRIENDS_MEDIA_S3_ENDPOINT`, `NODEFRIENDS_MEDIA_S3_BUCKET`, `NODEFRIENDS_MEDIA_S3_REGION` ainsi que `NODEFRIENDS_MEDIA_S3_ACCESS_KEY_ID` et `NODEFRIENDS_MEDIA_S3_SECRET_ACCESS_KEY` côté serveur. Les identifiants ne sont pas versionnés et aucun bucket NodeWorld ne sert de repli. La recette locale utilise un faux service S3 sur boucle locale ; elle ne vaut pas validation d’un fournisseur réel.

### Modérateurs NodeFriends (T-38.01)

Les admins NodeWorld ont accès à **Paramètres → Compte → Gérer les modérateurs**. Ils peuvent ajouter ou retirer un droit local par UUID de compte NodeWorld. Cette liste ne modifie ni les droits NodeWorld ni les invitations bêta. NodeFriends interroge `GET /auth/session` côté serveur avant d’afficher la liste ou de la modifier. Le statut reflète les droits portés par le jeton Cognito courant : la recette locale ne mesure pas le délai de propagation d’un changement réel dans Cognito. Les signalements et les mesures de modération ne sont pas inclus dans cet écran.

### Signalements (T-29)

Depuis un contenu accessible, un membre connecté peut le signaler avec un motif obligatoire et des détails facultatifs. Les éléments Messenger sont relus via l’API officielle de la conversation et prévisualisés avant envoi ; uniquement le texte ciblé et jusqu’à cinq messages sélectionnés sont chiffrés dans le dossier NodeFriends. Les images historiques de Messenger ne sont pas recopiées. Aucun envoi vers la file de modération NodeWorld et aucune sanction automatique. Les extraits Messenger sont effacés à J+30 après la clôture définitive.

### Revue des signalements (T-30.01)

Les responsables accèdent à la file de leur groupe depuis sa fiche et peuvent transmettre un dossier à NodeFriends. Les modérateurs de la plateforme ouvrent leur file depuis **Paramètres → Compte → Modération NodeFriends**. Les dossiers hors groupe, visant le groupe entier, issus de Messenger ou signalés pour violence/menaces, sexualisation d’enfants ou mise en danger de mineurs arrivent directement à NodeFriends. Une transmission ne sanctionne personne et ne change pas la visibilité du contenu. Les mesures sont motivées et confirmées. Masquer un contenu conserve son original et ne change pas les autres contenus. Une suspension locale empêche l’usage connecté de NodeFriends, sans modifier l’accès VR ; elle expire à la date prévue ou est levée par l’équipe. Le motif et la durée sont visibles sur l’écran d’état du compte. Le membre visé a 30 jours à compter de la décision pour déposer un recours unique dans **Décisions de modération et recours** (accessible même en cas de suspension). Seul un autre modérateur NodeFriends peut décider du recours. Un rétablissement ne change pas l’audience originale.

Les connexions PostgreSQL NodeFriends utilisent UTC pour que les délais restent exacts au changement d’heure. Le serveur NodeFriends en mode production démarre la maintenance au premier accès à l’application configurée et la relance chaque minute. Elle clôt les dossiers non contestés à la date d’échéance et purge les extraits Messenger 30 jours après clôture, y compris au retour d’un arrêt du serveur. L’accès aux preuves expirées est refusé, indépendamment de la purge physique.

### Notifications internes (T-28)

La cloche affiche les alertes et le nombre de non lues. **Paramètres → Notifications** permet de désactiver les alertes futures d’une catégorie sans les effacer. Messenger ne produit une alerte NodeFriends que pour un message reçu en direct : ni rattrapage, ni extrait, ni changement de lecture d’une conversation. La recette utilise PostgreSQL et un NodeWorld simulé ; aucun déploiement n’est requis. Voir le [guide des notifications](docs/user-guide/notifications.md).

### Limites anti-spam (T-31)

Chaque membre peut créer 5 publications et 15 commentaires ou réponses par 10 min, ainsi que 10 invitations de groupe par heure. Seule l’action concernée est limitée. Les refus n’ajoutent ni publication ni alerte ; les brouillons restent disponibles. Pas de nouveau quota pour les signalements, les amitiés ou la messagerie. Les échéances sont calculées côté PostgreSQL et les entrées expirées sont purgées par la maintenance serveur. Le masquage personnel reste distinct.

### Blocage partagé (T-21)

Les actions de blocage depuis Amis, une conversation ou une publication utilisent l’API NodeWorld, après annonce de leurs effets sur NodeFriends, Messenger et NodeWorld VR. **Paramètres → Confidentialité → Comptes bloqués** présente seulement les blocages du membre et permet de les lever. L’historique de messages reste lisible et l’amitié n’est pas recréée. Un blocage lancé depuis NodeFriends annule aussi les demandes d’amis locales identifiées entre ces comptes. Si un pseudo est ambigu, la demande est mise en pause sans renvoi automatique. Les tests utilisent un NodeWorld simulé. Le masquage personnel reste hors de ce lot.

### Télécharger ses données (T-33)

Dans **Paramètres → Compte**, le titulaire peut préparer son archive en arrière-plan. Le ZIP reste téléchargeable 24 h après préparation ; le lien est privé et revérifié à chaque téléchargement. Le stockage S3-compatible privé existant doit autoriser Get, Put, Delete dans le préfixe `nodefriends/export/` et les opérations multipart pour les grosses archives. Avec la gestion des versions, autoriser aussi la liste des versions et leur suppression. Configurer la purge des chargements multipart incomplets pour les arrêts brutaux du serveur. L’archive expirée ne peut plus être téléchargée ; la maintenance rejoue les suppressions après une panne. Les originaux ne sont ni recodés ni modifiés. Le JSON contient aussi les champs propres au profil NodeFriends, sans clés de stockage. Pour les couvertures, le préfixe privé `nodefriends/profils/` requiert Get, Put et Delete pour servir et remplacer les copies.

Le [format ZIP](https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT) est produit avec les primitives de Node.js 24 et testé par un lecteur indépendant. Les tests ZIP utilisent Python 3. Le volet Messenger ne consulte jamais l’historique qui marque lu ; si l’API dédiée n’est pas accessible, le ZIP NodeFriends reste disponible avec un avertissement. Les routes Messenger sont vérifiées dans un banc simulé, pas en production. L’export demandé avant fermeture continue à se préparer et reste téléchargeable par le titulaire après reconnexion, sans rouvrir le profil. Voir [le parcours de fermeture et d’annulation](docs/user-guide/profil-parametres.md#fermer-ton-profil-nodefriends).

### Recherche globale (T-24)

Disponible aux membres connectés depuis l’en-tête ou la loupe mobile. Voir le [guide](docs/user-guide/recherche.md) et les [parcours de test](docs/qualite/e2e/e2e-25.md).

### Apparence (T-14)

Trois thèmes, taille du texte et densité du fil dans [Paramètres → Apparence](docs/user-guide/profil-parametres.md#apparence). Les réglages sont synchronisés par compte et réinitialisables indépendamment de l’autoplay.

### Accessibilité des parcours essentiels (T-32)

La cible est WCAG 2.2 AA. La première passe locale couvre le lien d’évitement, les modes du fil, la sortie de Shorts, le réordonnancement des photos au clavier et des commandes mobiles. Voir [le périmètre et les limites de la recette](docs/qualite/e2e/e2e-18.md). Elle ne vaut pas déclaration de conformité.

La [reprise après expiration](docs/qualite/e2e/e2e-26.md) conserve la saisie en mémoire de l’onglet, pour le même compte uniquement. Elle ne renvoie rien automatiquement.

Les [alternatives des médias](docs/qualite/e2e/e2e-27.md) comprennent le texte alternatif, la transcription audio et jusqu’à cinq pistes WebVTT facultatives par vidéo.

## Lire le projet

Commencer par le [sommaire de la documentation](docs/README.md), puis par la fiche de la fonctionnalité. Consulter les maquettes pour le design et les ADR pour les décisions effectivement validées. Un point ouvert n’autorise pas à faire un choix par défaut.

## Kanban des tickets

Le tableau [Mermaid Kanban](https://mermaid.js.org/syntax/kanban.html) reprend les **140 fiches**, dont 13 décisions. Il sépare le travail vérifié localement des recettes qui nécessitent les services ou appareils réels et des sujets hors lancement. Voir [l’état de la recette MVP](docs/produit/recette-mvp-local.md) pour les preuves et les limites. La démo des deux fronts est suivie dans [T-16.04](docs/taches/t-16-04-lancer-la-demo-locale-nodeworld-et-nodefriends.md).

Pour ouvrir la fiche d’un ticket, retrouve son identifiant `T-xx.yy` dans le [sommaire cliquable des tâches](docs/taches/README.md). C’est aussi la version texte si ton lecteur ne rend pas les Kanban Mermaid.

```mermaid
kanban
  terminees[Terminé · Réalisation ou cadrage · 77]
    t15_03[T-15.03 · Trois modes sans dépendance à l’IA vérifiés]
    t32_02[T-32.02 · États, agrandissement et reprise de rédaction recettés]
    t34_01[T-34.01 · Vie des réactions vérifiée]
    t34_02[T-34.02 · Refus d’envoi et retrait de commentaire vérifiés]
    t34_03[T-34.03 · Refus de réaction et ancien lien de commentaire vérifiés]
    t35_01[T-35.01 · Sources et représentation du fil chronologique vérifiées]
    t37_01[T-37.01 · Écran de bienvenue à la première connexion]
    t37_02[T-37.02 · Accès au fil et reprise du lien autorisé]
    t37_03[T-37.03 · Parcours vérifié sans permissions facultatives ni modèle IA]
    t38_02[T-38.02 · Journal de modération et archivage chiffré un an]
    t38_03[T-38.03 · Révocation et périmètre vérifiés en local]
    t39_01[T-39.01 · Écran neutre et reprise par connexion vérifiés]
    t39_02[T-39.02 · Retour Galerie après actualisation, sans provenance dans le lien]
    t39_03[T-39.03 · Perte d’accès et panne distinguées en recette locale]
    t40_01[T-40.01 · Consulter un profil sans envoyer une demande]
    t40_02[T-40.02 · Mentions et alertes internes sans élargir l’audience]
    t40_03[T-40.03 · Abonnements et découverte par mots-dièse sans suivi de sujet]
    t41_01[T-41.01 · Lancement sans réglage IA ni modèle vérifié localement]
    t35_02[T-35.02 · Perte d’accès vérifiée dans les trois modes du fil]
    t35_03[T-35.03 · Nouveautés, reprise, perte d’accès et pannes vérifiées]
    t11_02[T-11.02 · Voir et fermer les autres sessions NodeFriends]
    t11_01[T-11.01 · Afficher les identifiants du compte commun au titulaire]
    t22_01[T-22.01 · Brouillons privés accessibles sur tous les appareils du même compte]
    t22_02[T-22.02 · Relance de publication sans doublon vérifiée]
    t22_03[T-22.03 · Refus, correction et conservation du brouillon vérifiés]
    t12_01[T-12.01 · Confidentialité du profil et liens de contact vérifiés]
    t12_02[T-12.02 · Audience par défaut Amis ou Public vérifiée]
    t12_03[T-12.03 · Comptes bloqués et confirmation du déblocage vérifiés]
    t24_01[T-24.01 · Champs, tri et droits de recherche validés]
    t42_01[T-42.01 · Édition, visibilité des commentaires et corbeille validées]
    t17_01[T-17.01 · Transitions et délai de fermeture validés]
    t33_01[T-33.01 · Périmètre et accès privé de l’export validés]
    t33_02[T-33.02 · ZIP privé 24 h, repli et expiration vérifiés localement]
    t21_01[T-21.01 · Blocage partagé validé]
    t21_02[T-21.02 · Confirmation et gestion des blocages raccordées]
    t21_03[T-21.03 · Déblocage, groupes et historique vérifiés]
    t31_01[T-31.01 · Seuils anti-spam approuvés et documentés]
    t31_02[T-31.02 · Limites locales et reprise raccordées]
    t31_03[T-31.03 · Concurrence, dépassement et reprise vérifiés]
    t13_01[T-13.01 · Préférences d’alertes internes vérifiées par compte]
    t28_01[T-28.01 · Identifier les événements et les préférences par canal]
    t28_02[T-28.02 · Présenter le centre d’alertes et les liens encore autorisés]
    t28_03[T-28.03 · Recetter lecture, désactivation et notification vers un contenu masqué]
    t29_03[T-29.03 · Recetter doublon, accès retiré et protection de l’identité du déclarant]
    t16_01[T-16.01 · Reprendre les repères visuels d’inscription et de connexion NodeWorld]
    t16_04[T-16.04 · Démo locale à trois comptes et formulaire NodeWorld vérifiée]
    t01_01[T-01.01 · Accueil public et inscription principale vérifiés]
    t01_02[T-01.02 · Formats de partage et lien GitHub en pied de page vérifiés]
    t01_03[T-01.03 · Recetter les orientations visiteur sur PC et mobile]
    t19_01[T-19.01 · Définir les états et actions d’une demande réciproque]
    t20_01[T-20.01 · Matrice des audiences personnelles et de groupe vérifiée]
    t02_01[T-02.01 · Poser le rail PC et la barre mobile selon la maquette]
    t02_02[T-02.02 · Repère Paramètres conservé dans les sous-pages]
    t02_03[T-02.03 · Sous-pages et exception plein écran vérifiées]
    t04_01[T-04.01 · Construire le compositeur texte et le choix d’audience]
    t04_02[T-04.02 · Panneau Médias, limites photo et ordre du carrousel vérifiés]
    t23_01[T-23.01 · Formats et refus médias cadrés]
    t04_03[T-04.03 · Brouillon privé et publication distincts en recette locale]
    t05_01[T-05.01 · Détail et carrousel vérifiés sur ordinateur et mobile]
    t05_02[T-05.02 · Index et ordre du carrousel mixte vérifiés]
    t05_03[T-05.03 · Commandes et retours du détail vérifiés]
    t03_01[T-03.01 · Classique, Galerie et Shorts vérifiés dans le fil]
    t03_02[T-03.02 · Afficher la liste Classique et la mosaïque Galerie distinctement]
    t03_03[T-03.03 · Relier la Galerie au détail et Shorts à son lecteur]
    t36_02[T-36.02 · Intégrer le lecteur vertical avec une sortie explicite]
    t06_01[T-06.01 · Intégrer le sélecteur avec aperçu et confirmation séparés]
    t06_02[T-06.02 · Raccorder l’envoi de commentaire et les actions du détail]
    t06_03[T-06.03 · Recetter annulation de réaction et commentaire non envoyé]
    t25_01[T-25.01 · Enregistrements privés et retrait indépendant vérifiés]
    t25_02[T-25.02 · Liens Public, Amis et repartage sans élargissement vérifiés]
    t25_03[T-25.03 · Droits des liens et favoris revérifiés après changement]
    t08_01[T-08.01 · Afficher Mes groupes et Découvrir comme vues distinctes]
    t08_02[T-08.02 · Intégrer la recherche et la liste des invitations]
    t08_03[T-08.03 · Présenter l’entrée de création sans présumer des droits]
    t26_01[T-26.01 · Adhésion, demande et invitation sans doublon vérifiées]
    t26_02[T-26.02 · Droits des adhérents et responsables vérifiés]
    t26_03[T-26.03 · Départ du groupe et perte des droits vérifiés]
  recetteLocale[Raccordé · Recette réelle en attente · 44]
    t16_02[T-16.02 · Accès et retour OIDC vérifiés sur mock ; SSO réel à vérifier]
    t16_03[T-16.03 · Déconnexion locale recettée ; cohabitation des sessions à vérifier]
    t32_01[T-32.01 · Clavier et focus recettés ; lecteurs d’écran réels à vérifier]
    t32_03[T-32.03 · Parcours automatisés recettés ; appareils réels à vérifier]
    t36_01[T-36.01 · Formats Shorts cadrés ; import au poids plafond à recetter]
    t36_03[T-36.03 · Sortie et retrait d’accès vérifiés ; appareils et poids plafond à recetter]
    t27_01[T-27.01 · Droits d’ouverture et identité du destinataire vérifiés]
    t27_02[T-27.02 · Envoi texte et refus recettés avec Messenger simulé]
    t27_03[T-27.03 · Blocage, brouillon et confirmation perdue vérifiés localement]
    t14_01[T-14.01 · Thèmes clair, sombre et système intégrés]
    t14_02[T-14.02 · Lecture, mouvement et synchronisation vérifiés localement]
    t14_03[T-14.03 · Réinitialisation de l’apparence vérifiée localement]
    t24_02[T-24.02 · Recherche globale PC et mobile raccordée]
    t24_03[T-24.03 · Panne, pagination et perte d’accès vérifiées localement]
    t10_01[T-10.01 · En-tête et informations du profil personnel vérifiés localement]
    t10_02[T-10.02 · Publications, Médias et À propos vérifiés localement]
    t42_02[T-42.02 · Édition et changement d’audience vérifiés localement]
    t42_03[T-42.03 · Retrait, liens, favoris et restauration vérifiés localement]
    t10_03[T-10.03 · Édition du profil et de la couverture vérifiée localement]
    t18_01[T-18.01 · Mini-profil public et distinction du titulaire vérifiés localement]
    t18_02[T-18.02 · Détails amis et audiences vérifiés]
    t18_03[T-18.03 · Actions, renommage et accès direct vérifiés localement]
    t17_02[T-17.02 · Accès, annulation et passation raccordés]
    t17_03[T-17.03 · Retrait, restauration et échéance vérifiés localement]
    t33_03[T-33.03 · ZIP antérieur à la fermeture vérifié localement]
    t11_03[T-11.03 · Export et fermeture distincts vérifiés localement]
    t30_03[T-30.03 · Recours, rétablissement et purge vérifiés en local]
    t30_02[T-30.02 · Décisions et suspensions vérifiées en local]
    t30_01[T-30.01 · Files de revue et transfert raccordés]
    t29_01[T-29.01 · Entrées de signalement raccordées ; preuves jointes historiques à préciser]
    t29_02[T-29.02 · Collecte et accusé raccordés]
    t38_01[T-38.01 · Habilitations et écran privé raccordés ; mesures à venir]
    t19_02[T-19.02 · Raccorder les demandes sortantes, reçues et la fin d’amitié]
    t19_03[T-19.03 · Doublons, refus et retrait vérifiés localement]
    t07_01[T-07.01 · Demandes reçues et passage dans Mes amis vérifiés]
    t07_02[T-07.02 · Filtre limité aux amis confirmés vérifié]
    t07_03[T-07.03 · Raccourci vers l’historique Messenger vérifié localement]
    t20_02[T-20.02 · Détail, fil, Galerie et médias contrôlés en recette locale]
    t20_03[T-20.03 · Perte d’accès et ancienne réaction vérifiées localement]
    t23_02[T-23.02 · Alternatives et correction WebVTT recettées ; lecteurs d’écran à vérifier]
    t23_03[T-23.03 · Média indisponible identifié sans perdre les médias valides]
    t09_01[T-09.01 · Afficher et filtrer les conversations et leurs aperçus]
    t09_02[T-09.02 · Ouvrir le bon historique dans la conversation sélectionnée]
    t09_03[T-09.03 · Intégrer la saisie et le retour d’envoi]
  validees[Validé · Décisions · 13]
    t00_01[T-00.01 · Faire valider A-01 : Peut-on lire une publication « Public » sans être connecté]
    t00_02[T-00.02 · Faire valider A-02 : Quels comptes servent à se connecter]
    t00_03[T-00.03 · Faire valider A-03 : Que doit faire un blocage]
    t00_04[T-00.04 · Faire valider A-04 : D’où viennent les publications du premier fil]
    t00_05[T-00.05 · Faire valider A-05 : Quel périmètre média pour le premier lancement]
    t00_06[T-00.06 · Faire valider A-06 : Qui peut écrire à qui]
    t00_07[T-00.07 · Faire valider A-07 : Comment entre-t-on dans un groupe]
    t00_08[T-00.08 · Faire valider A-08 : Qui modère, avec quels pouvoirs et quel recours]
    t00_09[T-00.09 · Faire valider A-09 : Quelles conséquences après fermeture de compte]
    t00_10[T-00.10 · Faire valider A-10 : Quel premier usage de l’IA locale]
    t00_11[T-00.11 · Faire valider A-11 : Quelle audience par défaut et quels champs de profil]
    t00_12[T-00.12 · Faire valider A-12 : Quels rôles et publics pour la première ouverture]
    t00_13[T-00.13 · Faire confirmer le socle technique avant le code applicatif]
  externes[Hors lancement · Canaux externes · 2]
    t13_02[T-13.02 · Notifications navigateur non proposées]
    t13_03[T-13.03 · Récapitulatif e-mail non proposé]
  iapost[Après le lancement · Affinage IA · 4]
    t15_01[T-15.01 · Réglage IA après mise à disposition de l’affinage local]
    t15_02[T-15.02 · Vues de compatibilité après lancement, sans badge]
    t41_02[T-41.02 · Distinguer modèle absent, téléchargement, préparation et prêt]
    t41_03[T-41.03 · Recetter refus, échec et absence totale de bascule cloud]
```
