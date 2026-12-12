# Scénarios de recette transversaux

[Sommaire produit](README.md) · [MVP proposé](mvp.md) · [Dossier qualité](../qualite/README.md) · [Scénarios E2E](../qualite/e2e/README.md)

**Statut :** scénarios à exécuter quand le produit existera. Les règles proposées ne deviennent testables comme exigences fermes qu’après arbitrage. Aucun test applicatif n’a été exécuté.

## Jeu de départ

Utiliser des données fictives : Camille, autrice d’un carrousel ; Lucas, ami ; Maya, membre sans relation ; un visiteur anonyme ; un compte habilité de modération. Préparer un groupe de test, une conversation et un post privé. Matériel de vérification : PC, mobile, navigateur éligible à l’IA locale et navigateur non éligible si cette fonction est incluse.

| Test | Préparation et action | Résultat observable attendu | Dépendance |
| --- | --- | --- | --- |
| RT-01 | Camille publie le carrousel pour « Amis » ; Lucas puis Maya ouvrent son lien et consultent Galerie et recherche. | Lucas autorisé voit le même post. Maya ne voit ni contenu, ni extrait, ni miniature. | Amis par défaut et droits en vigueur |
| RT-02 | Camille modifie puis publie un brouillon ; elle répète l’action et Lucas rafraîchit le fil. | Un seul post apparaît, la légende et l’ordre sont corrects ; le brouillon n’a jamais été visible par Lucas. | Reprise des brouillons et visibilité validées |
| RT-03 | Lucas enregistre le lien ; Camille retire le post ou réduit son audience ; Lucas tente de l’ouvrir puis de réagir depuis une page ancienne. | Aucun accès ou action hors audience ; les aperçus de la version retirée ne réapparaissent pas. | A-01, règle de retrait |
| RT-04 | Lucas et Camille échangent un message ; Camille bloque Lucas ; Lucas tente une nouvelle demande et un nouvel envoi. | Ni demande ni nouvel envoi ; ancien historique lisible. Vérifier les deux clients Messenger et NodeFriends. | ADR-017 ; intégration à recetter |
| RT-05 | Un membre quitte un groupe ; il ouvre ensuite une notification menant à un post du groupe. | L’accès et l’extrait correspondent aux droits après le départ ; aucune fuite via l’alerte. | A-07 |
| RT-06 | Un membre signale un post ; une personne habilitée le traite ; un autre membre tente d’ouvrir le post retiré. | Résultat de modération cohérent d’une surface à l’autre ; identité privée du déclarant non exposée. | A-08 |
| RT-07 | Même parcours Galerie → détail → retour sur PC et mobile ; lecture de deux Shorts. | Rail PC pleine hauteur, barre mobile seulement, aucune navigation globale dans Shorts ; retour identifiable. | Règles d’éligibilité Shorts |
| RT-08 | Activer une taille de texte plus grande, parcourir le fil au clavier et tenter de confirmer une réaction sans souris. | Les contrôles gardent des libellés, un focus repérable et une action accessible, sans réaction au simple focus. | Critères détaillés d’accessibilité |
| RT-09 | Refuser la permission navigateur et, sur un autre appareil, ouvrir le réglage IA en mode indisponible. | Le fil et les messages restent accessibles ; aucune IA distante ; accordéon ouvert sur l’appareil non éligible. | A-10 si IA livrée |
| RT-10 | Un membre demande ses données ; un second membre tente d’ouvrir le résultat de cette demande. | Le second n’accède à aucune donnée privée ; l’état annoncé correspond à la disponibilité réelle pour le premier. | A-09 |

| RT-11 | En staging, dans un profil de navigateur propre, se connecter à NodeWorld VR par e-mail/mot de passe puis ouvrir NodeFriends dans le même navigateur. Refaire le test avec un compte Discord sans mot de passe NodeWorld. | Pas de ressaisie, pas de compte en double ; le retour vers une destination réservée n’aboutit que si l’utilisateur y est autorisé. Documenter séparément les deux parcours. | ADR-010 ; client OIDC et environnement staging prêts |
| RT-12 | Avec les deux services ouverts, se déconnecter dans NodeFriends, rafraîchir une vue réservée, puis choisir explicitement de se reconnecter. | NodeFriends ne montre plus son contenu réservé et ne se reconnecte pas au seul rafraîchissement. NodeWorld VR reste connecté ; le SSO peut servir à la reconnexion volontaire. | ADR-010 ; session et expiration à vérifier en staging |
| RT-13 | Ouvrir un média non public avec un compte autorisé, puis avec un compte hors audience via le lien direct. Retirer ensuite le droit au premier compte et réessayer. | Le média reste privé, y compris si son adresse est connue ; observer aussi les aperçus. | ADR-014 ; règle d’audience applicable |
| RT-14 | Ouvrir un post Public, son média et le mini-profil sans compte ; comparer avec un second post réglé sur Amis. Répéter après changement d’audience si ce parcours est retenu. | Public lisible, mini-profil limité au nom, pseudo et avatar ; le post Amis et ses médias ne sont pas accessibles sans droit. | ADR-015 |
| RT-15 | Dans un même compte, créer un échange dans Messenger puis ouvrir NodeFriends. Créer une demande depuis un non-ami et tester un blocage. | Même historique et même état de demande ; blocage interdit les nouveaux envois dans les deux clients sans effacer l’historique. | ADR-017 ; staging |
| RT-16 | Contrôler l’ordre initial, puis sur un jeu de données suffisant, comparer Classique, Galerie et Shorts avec/sans affinage IA local. | Au lancement, posts propres, amis, comptes dont l’abonnement est accepté et groupes rejoints du plus récent au plus ancien. Ensuite, l’ordre peut changer, pas l’ensemble éligible. Aucun réglage ni téléchargement IA au lancement ; proposer le réglage seulement une fois l’affinage local prêt dans les trois modes. Aucune IA distante sur appareil incompatible. | ADR-016 ; paramètres de recommandation à préciser |
| RT-17 | Fermer le profil NodeFriends après export ; vérifier les traces visibles, annuler avant l’échéance et répéter après 30 jours. | Profil, publications, commentaires et accès retirés ; annulation possible avant échéance uniquement. NodeWorld VR et historique Messenger inchangés. | ADR-019 ; modalités et rétention à préciser |
| RT-18 | Utiliser un compte invité en attente du jeu, puis un compte sans invitation. | Le premier entre dans la bêta NodeFriends, sans gagner l’accès au jeu VR ; le second ne peut pas entrer dans la bêta. | ADR-019 ; invitation à réaliser |
| RT-19 | Consulter Découvrir avec un compte non membre, demander l’adhésion à un groupe privé et signaler un contenu test. | Pas d’exposition des publications du groupe privé ; décision humaine et recours sans révéler la personne qui a signalé. | ADR-018 |
| RT-20 | Importer les quatre familles de fichiers selon l’[ADR-020](../adrs/adr-020-medias-du-mvp.md), aux limites puis au-delà ; tester un format non admis par famille et un Short hors ratio. | Chaque fichier conforme est admissible ; dépassements et formats non admis sont refusés. Contrôler séparément le nombre de photos, le poids, la durée et le ratio. | ADR-020 ; T-23.01 et T-36.03 |

## Cas de frontière

Pour chaque test d’accès, varier le point d’entrée : liste, index de recherche, lien direct, aperçu, alerte, ancienne page et retour dans l’historique. Tester aussi des échecs de chargement, la répétition d’un clic et les actions faites après un changement de droit. Les délais acceptables, seuils et modes opératoires chiffrés restent à arrêter.
