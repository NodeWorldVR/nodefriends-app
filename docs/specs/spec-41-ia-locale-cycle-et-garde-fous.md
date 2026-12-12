# SPEC-41 — IA locale : disponibilité, choix et indisponibilité

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Spécifier le choix de l’utilisateur, la disponibilité et les limites de l’affinage local de la mise en avant dans les trois modes du Fil d’actualité.


## Acteurs et préconditions

Membre ; navigation compatible ou indisponible ; modèle absent, en cours de chargement ou prêt.

## Exigences fonctionnelles

- **EF-41.1** — **Confirmé.** L’IA éventuelle fonctionne exclusivement en local via l’API Prompt de Chrome, sans bascule cloud. Le reste du réseau doit rester utilisable.
- **EF-41.2** — **Confirmé.** « Conditions de compatibilité » se trouve sous « Télécharger le modèle », fermé par défaut si compatible, ouvert sinon ; aucun badge de compatibilité.
- **EF-41.3** — **Proposition pour le lot qui expose le réglage.** Distinguer modèle à télécharger, préparation, modèle prêt et échec. La simple ouverture du réglage ne déclenche pas le téléchargement.
- **EF-41.4** — **Confirmé.** Un opt-in dans Paramètres active un affinage local et optionnel de la mise en avant dans Classique, Galerie et Shorts sur un navigateur compatible. Pas de mode séparé, masquage, contournement des droits ni bascule cloud. Pas de réglage ni de téléchargement de modèle IA au lancement chronologique. Afficher « Intelligence artificielle » uniquement quand l’affinage local de la mise en avant est prêt dans Classique, Galerie et Shorts.

- **EF-41.5** — **Confirmé le 10 décembre 2026.** Combiner les centres d’intérêt du profil et les contenus réellement ouverts ou regardés, sans compter le simple affichage. Historique par compte sur l’appareil, sur 30 jours. Rester en ordre chronologique tant que la fenêtre ne contient pas 10 contenus distincts consultés. « Personnaliser le fil » est désactivé par défaut et distinct de l’option IA. Quand la personnalisation est activée, une ouverture effective compte et un Short compte après 3 secondes lues, ou à la fin s’il est plus court. Remonter les sujets proches des intérêts ou des contenus consultés ; à égalité, conserver l’ordre chronologique.

## Parcours principaux

1. Ouvrir les réglages sur un appareil éligible sans lancer d’action, puis déclencher volontairement le téléchargement.
2. Ouvrir le réglage sur un appareil non éligible et vérifier que les autres rubriques restent utilisables.
3. Faire échouer une préparation du modèle puis revenir au fil sans activer de solution distante.

## États et cas limites

- La présence d’un navigateur de la bonne famille ne garantit pas la disponibilité ; ne pas promettre la compatibilité sur la seule base du navigateur.
- Après un échec, distinguer l’indisponibilité et la possibilité de retenter ; texte exact à valider.
- Le modèle préinstallé ou précédemment disponible peut ne plus l’être. L’interface ne présente pas un ancien état comme une promesse.

## Critères d’acceptation

- [ ] **CA-41.1** — Étant donné un appareil non compatible, quand la page s’ouvre, alors le téléchargement est indisponible et l’accordéon ouvert par défaut.
- [ ] **CA-41.2** — Étant donné un appareil compatible, quand la page s’ouvre, alors l’accordéon est fermé et la page n’affiche pas de badge.
- [ ] **CA-41.3** — Quand un téléchargement n’a pas été déclenché par le membre, alors l’ouverture de la page ne lance rien (proposition).
- [ ] **CA-41.4** — Quand le local échoue, alors aucun service IA distant n’est offert en remplacement et le membre peut utiliser le fil.
- [ ] **CA-41.5** — Étant donné un modèle en préparation, quand le téléchargement atteint sa fin mais que le modèle n’est pas prêt, alors l’interface ne prétend pas qu’il est déjà utilisable (proposition).
- [ ] **CA-41.6** — Étant donné un lot où l’opt-in et la recommandation sont disponibles, quand un membre active l’affinage local sur un navigateur compatible, alors chacun des trois modes conserve ses contenus éligibles ; en désactivant le réglage, le fil reste utilisable sans affinage local.

- [x] **CA-41.7 (EF-41.4), lancement** — Ni réglage ni téléchargement IA dans les paramètres ; le fil reste utilisable dans ses trois modes sans appel à l’API Prompt, même quand un navigateur simulé l’expose. [Recette Playwright locale](../../tests/e2e-db/welcome.spec.ts).
- [ ] **CA-41.7 (EF-41.4), lot ultérieur** — Le réglage n’apparaît que lorsque l’affinage local est prêt dans les trois modes.

## Points à valider

- Vérifier sur un vrai Chrome compatible le téléchargement puis l’affinage dans les trois modes. Aucun résultat de classement IA ni historique n’est envoyé au serveur.
- Libellés de disponibilité et reprise après échec.


## Références

- [Sommaire des spécifications](README.md)
- [SPEC-15 : parametres ia locale](spec-15-parametres-ia-locale.md)
- [ADR-016 — Fil et recommandations](../adrs/adr-016-fil-et-recommandations.md)
