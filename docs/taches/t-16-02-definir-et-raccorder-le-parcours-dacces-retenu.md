# T-16.02 — Définir et raccorder le parcours d’accès retenu

- **Fonctionnalité :** [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta ; identité à arbitrer
- **État :** À cadrer ; ne vaut pas autorisation de trancher
- **Références :** [SPEC-16 · Inscription et accès](../specs/spec-16-inscription-et-acces.md) · [Sommaire des tâches](README.md)

## Objectif

Définir et raccorder le parcours d’accès retenu.

## Périmètre et travail

- **EF-16.2** — **Proposition MVP.** Quand l’accès réussit, le membre voit le fil ou revient à sa destination si elle reste autorisée. Sans session, une destination réservée affiche l’invitation à se connecter sans révéler son contenu.
- **EF-16.3** — **Proposition MVP.** Un accès refusé ou interrompu laisse la personne hors session, montre un message exploitable et permet de réessayer ou de revenir à l’accueil. Le message ne confirme pas l’existence d’un compte à un tiers.
- **EF-16.5** — **Bloqué par arbitrage.** Les modes d’inscription, de vérification, de récupération et leur relation éventuelle avec NodeWorld VR ne sont pas définis. Ne pas traiter une inscription ou connexion NodeWorld VR comme une preuve d’accès NodeFriends.

## Dépendances et décisions

- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-16.2** — Étant donné un lien réservé ouvert sans session, quand la personne ouvre le lien, alors elle est invitée à se connecter et ne voit ni le texte ni le média réservé.
- [ ] **CA-16.3** — Étant donné une connexion réussie après ouverture d’un lien, quand la destination est autorisée, alors la personne la retrouve ; si elle ne l’est plus, une issue vers le fil est proposée.
- [ ] **CA-16.4** — Étant donné deux échecs d’accès de même catégorie pour un compte inconnu et un compte connu, quand le résultat est affiché, alors le message ne permet pas de les distinguer et propose de réessayer.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
