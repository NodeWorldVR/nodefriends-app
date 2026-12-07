# T-33.01 — Définir le contenu des données restituées et leurs destinataires

- **Fonctionnalité :** [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé ; modalités à arbitrer
- **État :** À cadrer ; ne vaut pas autorisation de trancher
- **Références :** [SPEC-33 · Données personnelles et portabilité](../specs/spec-33-donnees-et-portabilite.md) · [Sommaire des tâches](README.md)

## Objectif

Définir le contenu des données restituées et leurs destinataires.

## Périmètre et travail

- **EF-33.1** — **Confirmé :** Paramètres → Compte montre « Télécharger mes données » et « Supprimer le compte » ; la suppression est présentée comme définitive. Les étapes après ces points d’entrée n’ont pas été maquettées.
- **EF-33.2** — **Proposition MVP :** Avant une demande d’export, indiquer le périmètre prévu, le résultat attendu et l’état visible. Distinguer demande reçue, archive disponible et tentative échouée ; ne pas annoncer un téléchargement terminé avant sa disponibilité.
- **EF-33.5** — **Proposition MVP :** Après suppression confirmée, ne plus offrir l’accès au compte supprimé. L’historique des conversations, le contenu de tiers, les groupes et leurs responsabilités obéissent à une règle distincte à préciser avant lancement ; ne pas promettre l’effacement universel.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-33.1** — **Étant donné** que un membre ouvre Compte, **quand** il ne sélectionne aucun bouton, **alors** aucun export ni suppression n’est déclenché.
- [ ] **CA-33.2** — **Étant donné** que une demande est reçue mais l’archive n’est pas disponible, **quand** le membre vérifie son état, **alors** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- [ ] **CA-33.5** — **Étant donné** que la suppression du compte est confirmée comme réalisée, **quand** l’ancien titulaire tente de rouvrir son espace, **alors** le compte supprimé ne redevient pas accessible par simple navigation.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
