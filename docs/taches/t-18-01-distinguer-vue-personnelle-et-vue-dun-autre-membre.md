# T-18.01 — Distinguer vue personnelle et vue d’un autre membre

- **Fonctionnalité :** [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** MVP public proposé
- **État :** Vue du titulaire et mini-profil tiers vérifiés localement ; champs complets en T-18.02
- **Références :** [SPEC-18 · Profils publics et profils d’autres membres](../specs/spec-18-profils-publics.md) · [Sommaire des tâches](README.md)

## Objectif

Distinguer vue personnelle et vue d’un autre membre.

## Périmètre et travail

- **EF-18.1** — **Confirmé.** Le profil personnel validé présente une couverture, un avatar, les accès « Modifier » et « Paramètres », et les sections « Publications », « Médias », « À propos ».
- **EF-18.2** — **Proposition MVP.** Ouvrir le profil d’un autre membre présente son identité affichée et les seules sections accessibles au lecteur. Les commandes de modification du propriétaire n’y figurent pas.
- **EF-18.5** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : La vue hors connexion est un mini-profil de trois champs : nom affiché, pseudo, avatar. Ne pas assimiler cette vue au profil des membres.

## Dépendances et décisions

Sans session, le mini-profil dispose d’une copie minimale autorisée : pseudo et URL publique d’avatar NodeWorld, et nom d’affichage local. Aucun jeton, e-mail, bio, ville, centre d’intérêt, couverture ou ancienneté n’est transmis. Les publications personnelles explicitement publiques peuvent être lues ; les posts de groupe ne deviennent pas publics. La fermeture NodeFriends rend le mini-profil inaccessible. Pour un lecteur connecté, le blocage est revérifié auprès de NodeWorld.

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-18.1** — Étant donné son propre profil, quand le membre ouvre la page, alors il voit « Modifier », « Paramètres » et les trois sections validées.
- [ ] **CA-18.2** — Étant donné le profil accessible d’un autre membre, quand le lecteur l’ouvre, alors il voit l’identité affichée et ne voit pas de bouton de modification du profil.

- [ ] **Recette de l’arbitrage** — Sans session, aucune bio ni autre information de profil n’est révélée.

**Recette locale :** `tests/public-profile.unit.test.ts` et étape T-18.01 de `tests/e2e-db/own-profile.spec.ts`. Un autre membre ne voit pas Modifier le profil, un visiteur n’obtient aucun champ supplémentaire, un blocage protège entre comptes connectés et la fermeture retire l’accès même hors connexion.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
