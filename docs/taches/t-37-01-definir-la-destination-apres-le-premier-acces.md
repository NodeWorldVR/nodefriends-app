# T-37.01 — Définir la destination après le premier accès

- **Fonctionnalité :** [F-37 · Première utilisation et démarrage à vide](../fonctionnalites/f-37-parcours-de-demarrage.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta
- **État :** Réalisé, vérifié en SSR local, avec PostgreSQL jetable et Chromium
- **Références :** [SPEC-37 · Première utilisation et démarrage à vide](../specs/spec-37-parcours-de-demarrage.md) · [Sommaire des tâches](README.md)

## Objectif

Définir la destination après le premier accès.

## Périmètre et travail

- **Décision validée.** La première connexion membre ouvre un écran de bienvenue séparé avec **Aller au fil d’actualité**. Si un lien a été demandé et reste autorisé, proposer aussi **Reprendre le lien**. Les connexions suivantes ouvrent directement le lien autorisé, sinon le fil.

- **EF-37.1** — **Confirmé.** L’accueil public possède un bouton de création de compte ; les références visuelles des écrans d’inscription et de connexion existent sur NodeWorld VR.
- **EF-37.4** — **Proposition après MVP.** Un accompagnement ou des suggestions personnalisées peuvent être étudiés ; pas d’import de carnet ni de recommandations imposées.

- Décision appliquée : Conditionner le premier accès membre de la bêta à l’invitation NodeFriends, sans exiger d’être déjà admis au jeu.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-37.4** — Étant donné que l’étape d’accès n’est pas terminée, quand le membre revient, alors le parcours ne l’affiche pas comme déjà connecté (proposition).

- [x] **Recette de l’arbitrage** — Avec un compte invité mais en attente du jeu, atteindre la première vue NodeFriends sans changer l’admission au jeu.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
