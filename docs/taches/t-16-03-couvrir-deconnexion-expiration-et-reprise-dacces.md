# T-16.03 — Couvrir déconnexion, expiration et reprise d’accès

- **Fonctionnalité :** [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta ; identité validée, SSO à recetter
- **État :** Renouvellement et déconnexion locale recettés ; session parallèle NodeWorld réelle non testée
- **Références :** [SPEC-16 · Inscription et accès](../specs/spec-16-inscription-et-acces.md) · [Sommaire des tâches](README.md)

## Objectif

Couvrir déconnexion, expiration et reprise d’accès.

## Périmètre et travail

- **EF-16.3** — **Proposition MVP.** Un accès refusé ou interrompu laisse la personne hors session, montre un message exploitable et permet de réessayer ou de revenir à l’accueil. Le message ne confirme pas l’existence d’un compte à un tiers.
- **EF-16.4** — **Confirmé.** Se déconnecter dans NodeFriends ferme sa session seulement, sans déconnecter NodeWorld VR. Après actualisation, les vues réservées ne montrent aucun contenu privé ; une nouvelle connexion peut être demandée explicitement.

- Décision appliquée : En staging, dissocier les droits de la bêta de la session commune et de l’accès au jeu.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [A-02 · Identité et SSO validés](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-16.4** — Étant donné deux échecs d’accès de même catégorie pour un compte inconnu et un compte connu, quand le résultat est affiché, alors le message ne permet pas de les distinguer et propose de réessayer.
- [ ] **CA-16.5** — Étant donné les deux services ouverts, quand le membre se déconnecte dans NodeFriends puis actualise une page réservée, alors la session NodeWorld VR reste ouverte et aucun contenu privé NodeFriends ne s’affiche sans nouvelle connexion.

- [ ] **CA-16.6** — En staging, étant donné un utilisateur déjà connecté à NodeWorld VR, quand il ouvre NodeFriends dans le même navigateur, alors il n’a pas à ressaisir ses identifiants. Exécuter séparément avec un compte e-mail/mot de passe et un compte Discord sans mot de passe NodeWorld.
- [ ] En cas de retour vers une destination protégée, vérifier que les droits propres à NodeFriends restent appliqués.
- [ ] Après une déconnexion locale, vérifier que le rafraîchissement ne réouvre pas la session et que l’utilisateur peut relancer volontairement la connexion.

- [ ] **Recette de l’arbitrage** — Une session commune sans invitation ne donne pas accès aux zones membres de la bêta ; un lien de post Public reste lisible hors connexion.

**Périmètre de la preuve.** Le test local n’observe aucun retour automatique de session après déconnexion NodeFriends. Les erreurs d’accès simulées ne distinguent pas un compte non résolu d’un compte non invité. La connexion SSO réelle, la session NodeWorld en parallèle et les deux méthodes de connexion restent à recetter.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
