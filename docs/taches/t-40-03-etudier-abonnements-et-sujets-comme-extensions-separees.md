# T-40.03 — Étudier abonnements et sujets comme extensions séparées

- **Fonctionnalité :** [F-40 · Découverte sociale et mentions](../fonctionnalites/f-40-decouverte-sociale-et-mentions.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP
- **État :** Abonnements et découverte par mots-dièse réalisés et recettés en local
- **Références :** [SPEC-40 · Découverte sociale et mentions](../specs/spec-40-decouverte-sociale-et-mentions.md) · [Sommaire des tâches](README.md)

## Objectif

Distinguer l’abonnement à un compte de la découverte par mot-dièse.

## Périmètre et travail

- **EF-40.3 — Abonnements confirmés au MVP.** Un abonnement nécessite une demande et l’acceptation du compte suivi. Il ne crée ni amitié ni droit de lecture. Les publications personnelles accessibles de ce compte peuvent alors apparaître dans les trois modes du fil chronologique. Les fonctions de groupe et de repartage conservent leurs propres règles. Amis → Abonnements est privé : demandes reçues ou envoyées, comptes suivis, abonnés ; accepter, refuser, annuler, se désabonner ou retirer un abonné. Une seule alerte interne est créée lors de la demande puis lors de son acceptation.
- **Abonnements et blocages.** Un blocage confirmé dans NodeFriends annule demandes et abonnements dans les deux sens ; le déblocage ne les recrée pas. Les blocages externes sont appliqués à la lecture par NodeWorld et les blocages confirmés par sa liste sont réconciliés. Un blocage puis déblocage fait uniquement hors NodeFriends, sans événement ou état intermédiaire observé, ne peut pas être reconstitué.
- **Sujets/mots-dièse :** retenus au MVP pour la découverte uniquement. En étant connecté, cliquer un mot-dièse dans une publication ouvre la recherche **Publications**, filtrée à ce mot-dièse entier, sans distinction d’accents ou de casse. Les résultats suivent les droits de lecture actuels ; aucun abonnement, aucune alerte ni modification du fil.

## Dépendances et décisions

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-24 · Recherche et découverte](../fonctionnalites/f-24-recherche-et-decouverte.md)
- [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-40.4** — Un suivi accepté ajoute uniquement le contenu autorisé et peut cesser sans retirer une amitié ; un blocage ne laisse aucun suivi local réactivable.
- [x] **CA-40.5** — La recherche par mot-dièse n’affiche que les publications accessibles portant ce mot-dièse entier. Après perte d’accès, ni la publication ni son extrait n’apparaissent dans les résultats. Le fil reste inchangé.

## Livrable attendu

Espace privé Abonnements et accès à la recherche des publications par mot-dièse, sans suivi de sujet.
