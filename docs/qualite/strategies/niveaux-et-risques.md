# Stratégie · Niveaux et risques

[Sommaire](README.md) · [Traçabilité](../tracabilite.md)

## Choisir le niveau le plus simple qui prouve la règle

| Niveau | Cible | Exemples NodeFriends | Preuve insuffisante |
| --- | --- | --- | --- |
| Unitaire / règle | Calcul déterministe et frontières sur entrées contrôlées | Audience et blocage ; admissibilité d’un média ; échéance des 30 jours ; ordre initial du fil | Image d’écran montrant simplement une option |
| Composant / interaction | État visuel, interaction et accessibilité | Rail desktop, barre mobile, accordéon IA dans les deux états, survol de réaction distinct de la confirmation | Instantané qui ne déclenche pas l’action |
| Intégration / contrat | Persistance, autorisation et cohérence entre composants ou services | Publication complète d’un brouillon ; droits sur le lien média ; réévaluation après perte d’accès ; API et événements Messenger | Uniquement masquer le bouton côté interface |
| E2E | Parcours visible complet, de l’action au résultat durable | Accès bêta, autre lecteur, réaction, modération et recours, export et fermeture | Une réponse simulée présentée comme celle du service réel |
| Manuel sur appareil | Rendu, lecteur, permissions navigateur et technologies d’assistance | Mobile réel, PC, navigation avec clavier, essai avec lecteur d’écran, disponibilité de l’IA sur appareil compatible | Simulation mobile ou modèle local factice utilisé pour conclure à la compatibilité réelle |

## Combinaisons de risques à privilégier

- **Droits et confidentialité :** varier l’acteur, l’état de la relation, les groupes, le blocage et le point d’entrée (vue, lien, ancien aperçu, recherche, notification, fichier). Rejouer après perte du droit, dans un nouveau client, et vérifier la réponse observable en plus de l’interface.
- **Temps et transitions :** préparer les états « avant », « pendant » et « après ». Vérifier le retour d’une vue, la déconnexion, les permissions et la fermeture après délai sans attendre 30 jours ni modifier l’horloge d’un service partagé.
- **Réseau et réessai :** interrompre un transfert ou la connexion temps réel, puis reconnecter et vérifier l’état effectivement enregistré. Sur le même corpus, séparer message non envoyé, envoi confirmé, affichage optimiste et réconciliation.
- **Médias :** fixer un témoin conforme, varier un seul critère à la fois, puis les combiner. Pour les MP4, distinguer la reprise de lecture, la nouvelle requête après retrait de droit et un éventuel tampon déjà local.
- **Mise en avant :** corpus, audience et formats figés ; comparer les ensembles complets éligibles par mode, et pas seulement les premiers éléments. L’ordre peut changer après lancement, pas l’ensemble éligible.
- **Résilience et temps de réponse :** mesurer les parcours prioritaires avec volume reproductible (fil, carrousel, MP4 volumineux, reconnexion Messenger), sans fixer d’objectif chiffré sans décision. Ne pas lancer de charge sur une infrastructure non dédiée.
- **Accessibilité :** contrôle humain du nom, de l’état sélectionné, du focus et des commandes au clavier/tactile. Documenter les anomalies ; ne pas annoncer un niveau de conformité non validé.
