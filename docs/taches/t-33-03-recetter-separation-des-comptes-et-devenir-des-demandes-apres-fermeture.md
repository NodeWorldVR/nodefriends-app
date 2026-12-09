# T-33.03 — Recetter séparation des comptes et devenir des demandes après fermeture

- **Fonctionnalité :** [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- **Type :** Recette
- **Lot indicatif :** MVP public proposé ; modalités à arbitrer
- **État :** Recette locale effectuée sur PostgreSQL avec NodeWorld et Messenger simulés
- **Références :** [SPEC-33 · Données personnelles et portabilité](../specs/spec-33-donnees-et-portabilite.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter séparation des comptes et devenir des demandes après fermeture.

## Périmètre et travail

- **EF-33.2** — **Proposition MVP :** Avant une demande d’export, indiquer le périmètre prévu, le résultat attendu et l’état visible. Distinguer demande reçue, archive disponible et tentative échouée ; ne pas annoncer un téléchargement terminé avant sa disponibilité.
- **EF-33.3** — **Proposition MVP :** Limiter la remise de l’export au titulaire autorisé. Un lien partagé, un autre compte ou une demande devenue inaccessible ne doit pas donner accès à un export privé.
- **EF-33.4** — Voir les conséquences confirmées de la fermeture NodeFriends dans l’ADR lié.
- **EF-33.5** — Voir les conséquences confirmées de la fermeture NodeFriends dans l’ADR lié.

- Décision appliquée : Recetter fermeture après export proposé, 30 jours pour annuler, et préservation de l’identité commune et de l’historique Messenger. Une archive demandée avant fermeture continue à se préparer. Le titulaire peut la récupérer après reconnexion, sans rouvrir le profil. Le délai reste de 24 h à partir du moment où le ZIP est prêt. L’écran de fermeture ne permet pas de lancer un nouvel export et l’avertissement demeure si Messenger n’a pas pu être inclus.

Depuis **Paramètres → Compte → Télécharger mes données**, la préparation se poursuit en arrière-plan, même si le membre ferme la page. Le ZIP prêt est disponible **24 heures après sa préparation** dans un espace privé et la session du titulaire est vérifiée à chaque téléchargement. Le fichier expire puis est supprimé par la maintenance ; une indisponibilité du stockage est retentée, sans réactiver le lien. L’intégration est vérifiée avec un service Messenger simulé, pas déployée.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [T-33.01 · Définir le contenu des données restituées et leurs destinataires](./t-33-01-definir-le-contenu-des-donnees-restituees-et-leurs-destinataires.md)
- [T-33.02 · Raccorder demande, disponibilité, téléchargement et échec](./t-33-02-raccorder-demande-disponibilite-telechargement-et-echec.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-33.2** — **Étant donné** que une demande est reçue mais l’archive n’est pas disponible, **quand** le membre vérifie son état, **alors** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- [x] **CA-33.3** — **Étant donné** que A est titulaire d’une archive disponible, **quand** B tente d’utiliser son lien de récupération, **alors** B n’obtient ni le fichier ni son contenu.
- [x] **CA-33.4** — **Étant donné** que l’écran de suppression est ouvert, **quand** le membre choisit Annuler, **alors** il retrouve le compte inchangé.
- [x] **CA-33.5** — **Étant donné** que la suppression du compte est confirmée comme réalisée, **quand** l’ancien titulaire tente de rouvrir son espace, **alors** le compte supprimé ne redevient pas accessible par simple navigation.
- [ ] **CA-33.6** — **Étant donné** un profil fermé côté NodeFriends, **quand** le titulaire vérifie les autres services, **alors** son compte NodeWorld VR et son historique partagé Messenger restent inchangés.

- [ ] **Recette de l’arbitrage** — Vérifier que la fermeture ne supprime ni compte commun ni conversation Messenger, et que profil/posts/commentaires sont retirés de l’affichage NodeFriends.

**Preuve locale :** [E2E-15](../qualite/e2e/e2e-15.md) et `tests/e2e-db/account-closure.spec.ts`. Les champs de profil non arbitrés et le SSO réel restent hors de cette recette.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
