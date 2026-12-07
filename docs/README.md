# Documentation NodeFriends

[Retour à la racine](../README.md)

| Dossier | À quoi il sert |
| --- | --- |
| [Cadrage produit](produit/README.md) | MVP proposé, arbitrages et recette transversale. |
| [Fonctionnalités](fonctionnalites/README.md) | 42 fiches reliées aux specs, aux maquettes et aux tâches. |
| [Tâches](taches/README.md) | 126 tâches et 13 fiches de décision, dont 2 validées. |
| [Spécifications fonctionnelles](specs/README.md) | 42 fiches, distinguant maquettes confirmées, règles proposées et arbitrages. |
| [ADR](adrs/README.md) | Décisions confirmées, chacune accompagnée d’un diagramme Mermaid. |
| [Guide utilisateur](user-guide/README.md) | Fiches en français, centrées sur les usages prévus et les repères d’écran. |
| [Maquettes](maquettes/README.md) | Les 22 visuels validés, référencés depuis les spécifications. |

## Ne pas déduire une décision d’une maquette

- **Confirmé :** réseau libre et open source, identité visuelle inspirée de NodeWorld VR, écrans d’inscription et de connexion existants comme référence, navigation responsive, trois modes du Fil d’actualité, IA uniquement locale via l’API Prompt de Chrome.
- **Socle technique validé :** React Router v8 en Framework Mode avec SSR, TypeScript et Node.js dans un serveur applicatif unique, PostgreSQL avec Prisma, déploiement Docker portable et stockage compatible S3. Compte commun géré par NodeWorld VR, SSO par OIDC/Cognito à vérifier en staging, déconnexion limitée à NodeFriends. Voir les [ADR](adrs/README.md).
- **Autres sujets ouverts, non bloquants pour cette livraison :** licence précise, hébergeur, fournisseur S3, formats et traitement des médias, fonctions alimentées par l’IA, écrans encore non maquettés. Ouvrir un ADR seulement après validation d’une décision ; utiliser les sections « Points à valider » pour les incertitudes fonctionnelles.

## Portée de cette version

Documentation et références graphiques uniquement. Le guide décrit le produit prévu, pas un service disponible aujourd’hui. Les diagrammes s’affichent dans un lecteur compatible Mermaid, par exemple le rendu Markdown de GitHub.
