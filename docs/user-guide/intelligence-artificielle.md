# Intelligence artificielle sur mon appareil

> Guide de la future interface NodeFriends, d’après les maquettes validées.

L’intelligence artificielle est **facultative**. Quand elle est utilisée, Chrome exécute son modèle intégré **Gemini Nano** sur ton appareil. Aucun service d’IA distant ne prend le relais. Tu peux utiliser NodeFriends sans télécharger le modèle.

Au lancement, le fil reste chronologique. Lorsque la mise en avant sera disponible, l’IA locale pourra en affiner l’ordre dans **Classique**, **Galerie** et **Shorts**, si tu l’actives et que ton navigateur est compatible. Elle ne masque pas les autres contenus. Tu ne verras pas ce réglage au lancement. Il apparaîtra quand l’affinage local sera prêt dans les trois modes.

## Télécharger le modèle

1. Ouvre **Paramètres → Intelligence artificielle**.
2. Si le bouton **Télécharger le modèle** est actif, sélectionne-le pour lancer le téléchargement géré par Chrome.
3. Ouvre **Conditions de compatibilité** si tu veux consulter les prérequis. Cette section est fermée au départ quand la configuration est compatible.

## Si le bouton est désactivé

Lis le message au-dessus du bouton. La section **Conditions de compatibilité** est ouverte d’emblée pour t’aider à faire le point. Une version récente du navigateur ne suffit pas à elle seule : l’appareil doit également remplir les conditions de Chrome.

Chrome documente notamment Windows 10 ou 11, macOS 13 ou ultérieur, Linux et les Chromebook Plus éligibles. Pour le texte, il faut une carte graphique avec plus de 4 Go de mémoire vidéo **ou** un processeur d’au moins 4 cœurs avec au moins 16 Go de mémoire vive. Chrome demande au moins **22 Go libres sur le disque qui héberge son profil** : il ne s’agit pas de la taille du modèle. La connexion doit être non limitée pour le téléchargement initial. Chrome pour Android et iOS ne prend pas en charge ce modèle local. Voir les [prérequis officiels de Chrome](https://developer.chrome.com/docs/ai/prompt-api#review_the_hardware_requirements).

Si ta configuration n’est pas prise en charge, tu peux simplement continuer à utiliser les autres fonctions de NodeFriends sans IA.

Voir aussi : [Profil et paramètres](profil-parametres.md) · [Sommaire du guide](README.md)
