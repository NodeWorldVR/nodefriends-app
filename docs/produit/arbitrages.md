# Arbitrages à décider

[Sommaire produit](README.md) · [Périmètre MVP](mvp.md)

Les questions ci-dessous ne valent pas validation. Une réponse explicite doit être reprise dans les spécifications concernées avant d’en tirer une règle ou de l’implémenter. Certaines peuvent être tranchées plus tard si leur chantier n’entre pas dans le premier lot.

| ID | Question à trancher | Choix à comparer, sans défaut implicite | Ce que cela débloque |
| --- | --- | --- | --- |
| A-01 | Peut-on lire une publication « Public » sans être connecté ? | Accès anonyme, membres connectés seulement, ou pas d’audience Public au lancement. | [Audiences](../specs/spec-20-droits-et-audiences.md), [liens directs](../specs/spec-39-liens-et-perte-acces.md), recherche et aperçus. |
| A-02 | Quels comptes servent à se connecter ? | Compte NodeFriends distinct ou identité partagée avec NodeWorld VR ; les écrans de NodeWorld VR restent une référence visuelle dans les deux cas. | [Inscription et accès](../specs/spec-16-inscription-et-acces.md) ; récupération et fermeture. |
| A-03 | Que doit faire un blocage ? | Déterminer le sort de l’amitié, des messages déjà échangés, du contenu partagé dans un groupe commun et des aperçus. Décider séparément de la restauration au déblocage. | [Blocage et masquage](../specs/spec-21-blocage-et-masquage.md) ; messagerie, recherche, alertes. |
| A-04 | D’où viennent les publications du premier fil ? | Amis, groupes rejoints, contenus publics ; définir chaque source et l’ordre choisi. Les abonnements ne sont pas un acquis. | [Composition du fil](../specs/spec-35-composition-du-fil.md). |
| A-05 | Quel périmètre média pour le premier lancement ? | Fixer les règles d’acceptation, limites et compatibilité des formats ; confirmer le lot de Shorts et sa distinction avec une vidéo classique. | [Médias](../specs/spec-23-medias-et-accessibilite.md), [Shorts](../specs/spec-36-shorts-lecture-et-publication.md). |
| A-06 | Qui peut écrire à qui ? | Amis seulement par défaut, paramètres configurables, demandes de messages à part ; effets de la perte d’une relation et du blocage distincts. | [Messagerie](../specs/spec-27-messagerie-droits-et-envoi.md). |
| A-07 | Comment entre-t-on dans un groupe ? | Ouvert, sur demande ou sur invitation ; rôles minimaux, publication autorisée et devenir du contenu après avoir quitté le groupe. | [Groupes](../specs/spec-26-groupes-adhesion-et-roles.md). |
| A-08 | Qui modère, avec quels pouvoirs et quel recours ? | Distinguer responsables de groupe et équipe plateforme ; préciser critères, communication, restriction, retrait et réexamen. | [Signalements](../specs/spec-29-signalements.md) et [modération](../specs/spec-30-moderation-et-recours.md). |
| A-09 | Quelles conséquences après fermeture de compte ? | Définir contenu propre, messages d’autrui, délai, éventuelle réactivation, portée et suivi des exports et des retraits. | [Cycle de compte](../specs/spec-17-cycle-de-vie-compte.md), [portabilité](../specs/spec-33-donnees-et-portabilite.md). |
| A-10 | Quel premier usage de l’IA locale ? | Aucun usage n’est acté. Valider un scénario, son écran, ses entrées et son lot avant de choisir de le livrer. Aucun repli cloud. | [IA locale](../specs/spec-41-ia-locale-cycle-et-garde-fous.md). |
| A-11 | Quelle audience par défaut et quels champs de profil ? | Valider le choix par défaut et chaque champ visible séparément ; « Amis » dans une maquette est un exemple. | [Confidentialité](../specs/spec-12-parametres-confidentialite.md), [profils](../specs/spec-18-profils-publics.md). |
| A-12 | Quels rôles et publics pour la première ouverture ? | Définir la population invitée, l’assistance et la gestion des situations sensibles. Pas d’âge minimal ni de politique inventés. | [Exploitation](../specs/spec-38-roles-et-exploitation.md), contrôle avant ouverture. |

**Architecture laissée ouverte à la demande de Nicolas :** choix front, back, base, authentification, stockage, hébergement, identité partagée et licence précise. Les seules décisions consignées sont dans le [registre des ADR](../adrs/README.md).
