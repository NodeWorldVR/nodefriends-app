# F-41 — IA locale : disponibilité, choix et indisponibilité

- **Lot indicatif :** Lot à arbitrer ; contrainte locale confirmée
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-41 · IA locale : disponibilité, choix et indisponibilité](../specs/spec-41-ia-locale-cycle-et-garde-fous.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Spécifier les états utilisateur autour de l’IA locale sans définir d’usage IA à la place du produit.

## Acteurs et contexte

Membre ; navigation compatible ou indisponible ; modèle absent, en cours de chargement ou prêt.

## Périmètre fonctionnel et niveau de validation

- **EF-41.1** — **Confirmé.** L’IA éventuelle fonctionne exclusivement en local via l’API Prompt de Chrome, sans bascule cloud. Le reste du réseau doit rester utilisable.
- **EF-41.2** — **Confirmé.** « Conditions de compatibilité » se trouve sous « Télécharger le modèle », fermé par défaut si compatible, ouvert sinon ; aucun badge de compatibilité.
- **EF-41.3** — **Proposition MVP si la fonction est retenue au lot initial.** Distinguer modèle à télécharger, téléchargement ou préparation en cours, modèle prêt et échec. Ne pas lancer le téléchargement à la seule ouverture du réglage.
- **EF-41.4** — **Bloqué par arbitrage.** Le premier usage de l’IA, ses entrées, la conservation éventuelle des résultats et son lot de livraison ne sont pas définis.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-41.01](../taches/t-41-01-cadrer-le-premier-usage-ia-et-son-lot-sans-limposer.md) | Cadrer le premier usage IA et son lot sans l’imposer | Cadrage fonctionnel |
| [T-41.02](../taches/t-41-02-distinguer-modele-absent-telechargement-preparation-et-pret.md) | Distinguer modèle absent, téléchargement, préparation et prêt | Réalisation / intégration |
| [T-41.03](../taches/t-41-03-recetter-refus-echec-et-absence-totale-de-bascule-cloud.md) | Recetter refus, échec et absence totale de bascule cloud | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- Aucun.

**Décisions liées :** [A-10](../taches/t-00-10-faire-valider-a-10-quel-premier-usage-de-lia-locale.md)

- Quel premier usage, par qui et dans quel écran ? Livrer en même temps que le MVP ou après ? Quelles données restent strictement locales selon le parcours validé ?

## Validation de la fonctionnalité

- [ ] **CA-41.1** — Étant donné un appareil non compatible, quand la page s’ouvre, alors le téléchargement est indisponible et l’accordéon ouvert par défaut.
- [ ] **CA-41.2** — Étant donné un appareil compatible, quand la page s’ouvre, alors l’accordéon est fermé et la page n’affiche pas de badge.
- [ ] **CA-41.3** — Quand un téléchargement n’a pas été déclenché par le membre, alors l’ouverture de la page ne lance rien (proposition).
- [ ] **CA-41.4** — Quand le local échoue, alors aucun service IA distant n’est offert en remplacement et le membre peut utiliser le fil.
- [ ] **CA-41.5** — Étant donné un modèle en préparation, quand le téléchargement atteint sa fin mais que le modèle n’est pas prêt, alors l’interface ne prétend pas qu’il est déjà utilisable (proposition).

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
