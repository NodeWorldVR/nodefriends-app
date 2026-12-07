# Scénarios de recette transversaux

[Sommaire produit](README.md) · [MVP proposé](mvp.md)

**Statut :** scénarios à exécuter quand le produit existera. Les règles proposées ne deviennent testables comme exigences fermes qu’après arbitrage. Aucun test applicatif n’a été exécuté.

## Jeu de départ

Utiliser des données fictives : Camille, autrice d’un carrousel ; Lucas, ami ; Maya, membre sans relation ; un visiteur anonyme si cet accès est retenu ; un compte habilité de modération. Préparer un groupe de test, une conversation et un post privé. Matériel de vérification : PC, mobile, navigateur éligible à l’IA locale et navigateur non éligible si cette fonction est incluse.

| Test | Préparation et action | Résultat observable attendu | Dépendance |
| --- | --- | --- | --- |
| RT-01 | Camille publie le carrousel pour « Amis » ; Lucas puis Maya ouvrent son lien et consultent Galerie et recherche. | Lucas autorisé voit le même post. Maya ne voit ni contenu, ni extrait, ni miniature. | A-01, A-11 |
| RT-02 | Camille modifie puis publie un brouillon ; elle répète l’action et Lucas rafraîchit le fil. | Un seul post apparaît, la légende et l’ordre sont corrects ; le brouillon n’a jamais été visible par Lucas. | Reprise des brouillons et visibilité validées |
| RT-03 | Lucas enregistre le lien ; Camille retire le post ou réduit son audience ; Lucas tente de l’ouvrir puis de réagir depuis une page ancienne. | Aucun accès ou action hors audience ; les aperçus de la version retirée ne réapparaissent pas. | A-01, règle de retrait |
| RT-04 | Lucas et Camille échangent un message ; Camille bloque Lucas ; Lucas tente une nouvelle demande et un nouvel envoi. | Chaque résultat suit la règle de blocage retenue ; aucun message refusé n’est affiché comme envoyé. | A-03, A-06 |
| RT-05 | Un membre quitte un groupe ; il ouvre ensuite une notification menant à un post du groupe. | L’accès et l’extrait correspondent aux droits après le départ ; aucune fuite via l’alerte. | A-07 |
| RT-06 | Un membre signale un post ; une personne habilitée le traite ; un autre membre tente d’ouvrir le post retiré. | Résultat de modération cohérent d’une surface à l’autre ; identité privée du déclarant non exposée. | A-08 |
| RT-07 | Même parcours Galerie → détail → retour sur PC et mobile ; lecture de deux Shorts. | Rail PC pleine hauteur, barre mobile seulement, aucune navigation globale dans Shorts ; retour identifiable. | Règles d’éligibilité Shorts |
| RT-08 | Activer une taille de texte plus grande, parcourir le fil au clavier et tenter de confirmer une réaction sans souris. | Les contrôles gardent des libellés, un focus repérable et une action accessible, sans réaction au simple focus. | Critères détaillés d’accessibilité |
| RT-09 | Refuser la permission navigateur et, sur un autre appareil, ouvrir le réglage IA en mode indisponible. | Le fil et les messages restent accessibles ; aucune IA distante ; accordéon ouvert sur l’appareil non éligible. | A-10 si IA livrée |
| RT-10 | Un membre demande ses données ; un second membre tente d’ouvrir le résultat de cette demande. | Le second n’accède à aucune donnée privée ; l’état annoncé correspond à la disponibilité réelle pour le premier. | A-09 |

| RT-11 | En staging, dans un profil de navigateur propre, se connecter à NodeWorld VR par e-mail/mot de passe puis ouvrir NodeFriends dans le même navigateur. Refaire le test avec un compte Discord sans mot de passe NodeWorld. | Pas de ressaisie, pas de compte en double ; le retour vers une destination réservée n’aboutit que si l’utilisateur y est autorisé. Documenter séparément les deux parcours. | ADR-010 ; client OIDC et environnement staging prêts |
| RT-12 | Avec les deux services ouverts, se déconnecter dans NodeFriends, rafraîchir une vue réservée, puis choisir explicitement de se reconnecter. | NodeFriends ne montre plus son contenu réservé et ne se reconnecte pas au seul rafraîchissement. NodeWorld VR reste connecté ; le SSO peut servir à la reconnexion volontaire. | ADR-010 ; session et expiration à vérifier en staging |
| RT-13 | Ouvrir un média non public avec un compte autorisé, puis avec un compte hors audience via le lien direct. Retirer ensuite le droit au premier compte et réessayer. | Le média reste privé, y compris si son adresse est connue ; observer aussi les aperçus. | ADR-014 ; règle d’audience applicable |

## Cas de frontière

Pour chaque test d’accès, varier le point d’entrée : liste, index de recherche, lien direct, aperçu, alerte, ancienne page et retour dans l’historique. Tester aussi des échecs de chargement, la répétition d’un clic et les actions faites après un changement de droit. Les délais acceptables, seuils et modes opératoires chiffrés restent à arrêter.
