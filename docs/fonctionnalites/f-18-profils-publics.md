# F-18 — Profils publics et profils d’autres membres

- **Lot indicatif :** MVP public proposé
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-18 · Profils publics et profils d’autres membres](../specs/spec-18-profils-publics.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Aider un membre à reconnaître la personne dont il consulte le profil, à parcourir les données qu’elle rend visibles et à trouver les actions relationnelles disponibles. « Public » désigne ici la partie visible par un autre lecteur autorisé, pas nécessairement par un visiteur anonyme.

## Acteurs et contexte

- Propriétaire du profil et membre qui le consulte depuis un post, la liste d’amis ou une autre entrée disponible.
- Visiteur non connecté uniquement si l’exposition publique hors session est approuvée.
- Les sections de contenu restent soumises aux audiences de chaque élément ; l’accès au profil n’accorde pas l’accès à tous ses posts.

## Périmètre fonctionnel et niveau de validation

- **EF-18.1** — **Confirmé.** Le profil personnel validé présente une couverture, un avatar, les accès « Modifier » et « Paramètres », et les sections « Publications », « Médias », « À propos ».
- **EF-18.2** — **Proposition MVP.** Ouvrir le profil d’un autre membre présente son identité affichée et les seules sections accessibles au lecteur. Les commandes de modification du propriétaire n’y figurent pas.
- **EF-18.3** — **Proposition MVP.** Les actions de relation reflètent l’état réel : ajouter, demande en attente ou relation existante, selon les permissions. « Envoyer un message » n’est proposé que lorsque la règle d’accès à la messagerie l’autorise.
- **EF-18.4** — **Proposition MVP.** Les onglets « Publications » et « Médias » n’affichent aucun extrait, miniature ni total d’éléments inaccessibles. Un état vide reste compréhensible sans révéler de contenu masqué.
- **EF-18.5** — **Bloqué par arbitrage.** La consultation hors session, la liste des champs visibles par défaut et la visibilité quand une personne est bloquée doivent être approuvées.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-18.01](../taches/t-18-01-distinguer-vue-personnelle-et-vue-dun-autre-membre.md) | Distinguer vue personnelle et vue d’un autre membre | Cadrage et réalisation |
| [T-18.02](../taches/t-18-02-appliquer-la-visibilite-a-chaque-information-du-profil.md) | Appliquer la visibilité à chaque information du profil | Réalisation / intégration |
| [T-18.03](../taches/t-18-03-couvrir-les-profils-absents-renommes-supprimes-ou-non-accessibles.md) | Couvrir les profils absents, renommés, supprimés ou non accessibles | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](f-21-blocage-et-masquage.md)

**Décisions liées :** [A-11](../taches/t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

- Quelles informations autoriser hors session et lesquelles sont accessibles aux membres, amis ou seulement au propriétaire ?
- La messagerie est-elle ouverte à tous les membres, réservée aux amis ou soumise à une invitation ?
- Quels libellés, identifiants visibles et actions garder pour la future maquette d’un autre profil ?

## Validation de la fonctionnalité

- [ ] **CA-18.1** — Étant donné son propre profil, quand le membre ouvre la page, alors il voit « Modifier », « Paramètres » et les trois sections validées.
- [ ] **CA-18.2** — Étant donné le profil accessible d’un autre membre, quand le lecteur l’ouvre, alors il voit l’identité affichée et ne voit pas de bouton de modification du profil.
- [ ] **CA-18.3** — Étant donné une demande d’ami déjà envoyée, quand le demandeur rouvre le profil de l’autre membre, alors l’état de demande en cours remplace le bouton d’ajout initial.
- [ ] **CA-18.4** — Étant donné un média hors audience, quand le lecteur consulte « Médias », alors aucune miniature, aucun extrait et aucun compteur issu de cet élément ne s’affiche.
- [ ] **CA-18.5** — Étant donné un profil devenu inaccessible, quand le lecteur ouvre son lien, alors il n’obtient aucun champ du profil et dispose d’une issue.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
