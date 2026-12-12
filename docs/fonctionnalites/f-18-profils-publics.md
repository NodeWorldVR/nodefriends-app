# F-18 — Profils publics et profils d’autres membres

- **Lot indicatif :** Mini-profil public validé ; profil complet à cadrer
- **État :** Mini-profil, vue des amis et actions vérifiés localement.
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
- **EF-18.5** — **Confirmé.** Le mini-profil est lisible hors session ; la bio et les autres informations sont réservées aux membres autorisés. Le blocage masque le profil entre comptes connectés.

> **Arbitrages produit validés.** Mini-profil anonyme : nom affiché, pseudo, avatar seulement ; bio et autres champs réservés aux membres autorisés. Entre comptes connectés bloqués, masquage réciproque du profil et des posts. Le mini-profil n’est pas une condition d’accès aux posts explicitement Public.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Mini-profil

Sans session, le mini-profil dispose d’une copie minimale autorisée : pseudo et URL publique d’avatar NodeWorld, et nom d’affichage local. Aucun jeton, e-mail, bio, ville, centre d’intérêt, couverture ou ancienneté n’est transmis. Les publications personnelles explicitement publiques peuvent être lues ; les posts de groupe ne deviennent pas publics. La fermeture NodeFriends rend le mini-profil inaccessible. Pour un lecteur connecté, le blocage est revérifié auprès de NodeWorld.

## Vue détaillée et publications

La couverture, la bio, la ville, les centres d’intérêt et « Membre depuis » ne sont affichés qu’au titulaire et à ses amis confirmés. Un membre connecté non ami conserve le mini-profil et les onglets Publications et Médias, filtrés selon les droits de lecture de chaque post. Les publications Amis exigent l’amitié ; les posts de groupe suivent les droits propres du lecteur dans le groupe. Hors connexion, la fiche reste limitée au mini-profil et aux posts personnels Publics.

## Actions et accès direct

Sur la fiche d’un autre membre, un lecteur connecté voit les actions d’amitié applicables : ajouter, demande en cours, accepter ou refuser une demande reçue. Les actions utilisent la relation et les identifiants vérifiés auprès de NodeWorld à chaque action, sans nouvelle base d’amitiés. Un raccourci Message mène à la conversation si la messagerie est accessible ; consulter le profil ne marque aucun message comme lu. Les profils fermés, absents ou masqués entre comptes bloqués ne révèlent pas leurs champs. L’URL NodeFriends repose sur l’identifiant stable et ne change pas quand le pseudo est actualisé.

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

- Autorisations des champs additionnels entre membres, design du profil d’un tiers et libellés des actions ; droits de contact en [F-27](f-27-messagerie-droits-et-envoi.md).

## Validation de la fonctionnalité

- [ ] **CA-18.1** — Étant donné son propre profil, quand le membre ouvre la page, alors il voit « Modifier », « Paramètres » et les trois sections validées.
- [ ] **CA-18.2** — Étant donné le profil accessible d’un autre membre, quand le lecteur l’ouvre, alors il voit l’identité affichée et ne voit pas de bouton de modification du profil.
- [ ] **CA-18.3** — Étant donné une demande d’ami déjà envoyée, quand le demandeur rouvre le profil de l’autre membre, alors l’état de demande en cours remplace le bouton d’ajout initial.
- [ ] **CA-18.4** — Étant donné un média hors audience, quand le lecteur consulte « Médias », alors aucune miniature, aucun extrait et aucun compteur issu de cet élément ne s’affiche.
- [ ] **CA-18.5** — Étant donné un profil devenu inaccessible, quand le lecteur ouvre son lien, alors il n’obtient aucun champ du profil et dispose d’une issue.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Hors session, le visiteur voit seulement nom affiché, pseudo et avatar dans le mini-profil et peut lire les posts Public ; aucune bio n’est exposée.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
