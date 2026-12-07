# T-33.03 — Recetter séparation des comptes et devenir des demandes après fermeture

- **Fonctionnalité :** [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- **Type :** Recette
- **Lot indicatif :** MVP public proposé ; modalités à arbitrer
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-33 · Données personnelles et portabilité](../specs/spec-33-donnees-et-portabilite.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter séparation des comptes et devenir des demandes après fermeture.

## Périmètre et travail

- **EF-33.2** — **Proposition MVP :** Avant une demande d’export, indiquer le périmètre prévu, le résultat attendu et l’état visible. Distinguer demande reçue, archive disponible et tentative échouée ; ne pas annoncer un téléchargement terminé avant sa disponibilité.
- **EF-33.3** — **Proposition MVP :** Limiter la remise de l’export au titulaire autorisé. Un lien partagé, un autre compte ou une demande devenue inaccessible ne doit pas donner accès à un export privé.
- **EF-33.4** — **Proposition MVP :** Avant de confirmer la suppression, distinguer suppression du compte, déconnexion et autre fermeture éventuelle ; préciser les conséquences et signaler les éléments dont le sort dépend d’une politique non arrêtée.
- **EF-33.5** — **Proposition MVP :** Après suppression confirmée, ne plus offrir l’accès au compte supprimé. L’historique des conversations, le contenu de tiers, les groupes et leurs responsabilités obéissent à une règle distincte à préciser avant lancement ; ne pas promettre l’effacement universel.

## Dépendances et décisions

- [T-33.01 · Définir le contenu des données restituées et leurs destinataires](./t-33-01-definir-le-contenu-des-donnees-restituees-et-leurs-destinataires.md)
- [T-33.02 · Raccorder demande, disponibilité, téléchargement et échec](./t-33-02-raccorder-demande-disponibilite-telechargement-et-echec.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-33.2** — **Étant donné** que une demande est reçue mais l’archive n’est pas disponible, **quand** le membre vérifie son état, **alors** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- [ ] **CA-33.3** — **Étant donné** que A est titulaire d’une archive disponible, **quand** B tente d’utiliser son lien de récupération, **alors** B n’obtient ni le fichier ni son contenu.
- [ ] **CA-33.4** — **Étant donné** que l’écran de suppression est ouvert, **quand** le membre choisit Annuler, **alors** il retrouve le compte inchangé.
- [ ] **CA-33.5** — **Étant donné** que la suppression du compte est confirmée comme réalisée, **quand** l’ancien titulaire tente de rouvrir son espace, **alors** le compte supprimé ne redevient pas accessible par simple navigation.
- [ ] **CA-33.6** — **Étant donné** que le lien entre comptes NodeFriends et NodeWorld VR n’a pas été décidé, **quand** l’écran décrit la portée de la suppression, **alors** il n’affirme ni une suppression ni un maintien garanti du compte sur l’autre service.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
