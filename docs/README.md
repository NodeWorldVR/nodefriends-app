# Documentation NodeFriends

[Dépôt NodeFriends](https://github.com/NodeWorldVR/nodefriends-app/tree/implementation/nodefriends)

[Tester la démo locale NodeFriends et NodeWorld VR](demo-nodeworld.md) · [Publication de la documentation](publication-pages.md)

| Dossier | À quoi il sert |
| --- | --- |
| [Cadrage produit](produit/README.md) | MVP proposé, arbitrages et recette transversale. |
| [Fonctionnalités](fonctionnalites/README.md) | 42 fiches reliées aux specs, aux maquettes et aux tâches. |
| [Tâches](taches/README.md) | 127 tâches et 13 fiches de décision : 13 validées. |
| [Spécifications fonctionnelles](specs/README.md) | 42 fiches, distinguant maquettes confirmées, règles proposées et arbitrages. |
| [Exigences et tests](qualite/README.md) | Traçabilité, stratégies, cas de test et scénarios E2E (non exécutés). |
| [ADR](adrs/README.md) | Décisions confirmées, chacune accompagnée d’un diagramme Mermaid. |
| [Guide utilisateur](user-guide/README.md) | Fiches en français, centrées sur les usages prévus et les repères d’écran. |
| [Maquettes](maquettes/README.md) | Les 22 visuels validés, référencés depuis les spécifications. |

## Ne pas déduire une décision d’une maquette

- **Confirmé :** réseau libre et open source, identité visuelle inspirée de NodeWorld VR, écrans d’inscription et de connexion existants comme référence, navigation responsive, trois modes du Fil d’actualité, IA uniquement locale via l’API Prompt de Chrome.
- **Socle technique validé :** React Router v8 en Framework Mode avec SSR, TypeScript et Node.js dans un serveur applicatif unique, PostgreSQL avec Prisma, déploiement Docker portable et stockage compatible S3. Compte commun géré par NodeWorld VR, SSO par OIDC/Cognito à vérifier en staging, déconnexion limitée à NodeFriends. Voir les [ADR](adrs/README.md).
- **Autres sujets ouverts, non bloquants pour cette livraison :** licence précise, hébergeur, fournisseur S3, encodages et traitement des médias, paramètres d’affinage local, écrans encore non maquettés. Ouvrir un ADR seulement après validation d’une décision ; utiliser les sections « Points à valider » pour les incertitudes fonctionnelles.

- **Périmètre produit validé :** voir le [registre](produit/arbitrages.md) pour les 11 arbitrages examinés. Les formats et limites des médias du MVP sont validés. Le réglage IA est absent au lancement chronologique et apparaît quand l’affinage local est prêt dans les trois modes.

## Portée de cette version

Documentation et références graphiques uniquement. Le guide décrit le produit prévu, pas un service disponible aujourd’hui. Les diagrammes sont lisibles sur GitHub et s’affichent aussi sur le site généré par le workflow Pages.
