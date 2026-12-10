# T-16.02 — Définir et raccorder le parcours d’accès retenu

- **Fonctionnalité :** [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta ; identité validée, SSO à recetter
- **État :** Parcours local recetté avec le front NodeWorld et l’identité simulée ; SSO réel non testé
- **Références :** [SPEC-16 · Inscription et accès](../specs/spec-16-inscription-et-acces.md) · [Sommaire des tâches](README.md)

## Objectif

Définir et raccorder le parcours d’accès retenu.

## Périmètre et travail

- **EF-16.2** — **Proposition MVP.** Quand l’accès réussit, le membre voit le fil ou revient à sa destination si elle reste autorisée. Sans session, une destination réservée affiche l’invitation à se connecter sans révéler son contenu.
- **EF-16.3** — **Proposition MVP.** Un accès refusé ou interrompu laisse la personne hors session, montre un message exploitable et permet de réessayer ou de revenir à l’accueil. Le message ne confirme pas l’existence d’un compte à un tiers.
- **EF-16.5** — **Confirmé ; à recetter.** Le MVP doit réutiliser une session NodeWorld VR valide sans ressaisir ses identifiants. Le raccordement OIDC au client Cognito existant choisi pour NodeFriends reste à vérifier avec de vrais comptes e-mail/mot de passe et Discord. Aucun staging n’est lancé pour l’instant.

- Décision appliquée : Distinguer compte commun, admission NodeFriends en bêta et admission au jeu. L’invitation NodeFriends ne donne pas accès au jeu.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [A-02 · Identité et SSO validés](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-16.2** — Étant donné un lien réservé ouvert sans session, quand la personne ouvre le lien, alors elle est invitée à se connecter et ne voit ni le texte ni le média réservé.
- [x] **CA-16.3** — Étant donné une connexion réussie après ouverture d’un lien, quand la destination est autorisée, alors la personne la retrouve ; si elle ne l’est plus, une issue vers le fil est proposée.
- [x] **CA-16.4** — Étant donné deux échecs d’accès de même catégorie pour un compte inconnu et un compte connu, quand le résultat est affiché, alors le message ne permet pas de les distinguer et propose de réessayer.

- [ ] **CA-16.6** — En staging, étant donné un utilisateur déjà connecté à NodeWorld VR, quand il ouvre NodeFriends dans le même navigateur, alors il n’a pas à ressaisir ses identifiants. Exécuter séparément avec un compte e-mail/mot de passe et un compte Discord sans mot de passe NodeWorld.

- [ ] **Recette de l’arbitrage** — En staging, un compte invité mais en attente du jeu peut accéder à NodeFriends ; son état d’admission au jeu ne change pas.

## Avancement

- Configuration serveur : lecture des variables Cognito alignées sur l’API NodeWorld ; émetteur dérivé du pool si aucune surcharge n’est renseignée. Les valeurs de staging ne sont pas versionnées et aucun fournisseur n’est activé si la configuration est vide.
- Module serveur `openid-client` : découverte, demande de code + PKCE S256 et vérification du retour (état, nonce, signature du jeton). Tests Playwright sur fournisseur synthétique : succès, retour rejoué et refus d’un état ou d’un nonce incorrects.
- Stockage de session et transactions OIDC à usage unique testés sur une base PostgreSQL 17.11 jetable. Cookie hôte uniquement, Secure et HttpOnly ; aucun compte ni champ de profil copié, aucune migration NodeWorld.
- Admission validée : liste NodeFriends par UUID de compte NodeWorld. Le serveur lit l’UUID via `GET /profiles/me` avec le jeton d’identité vérifié ; aucun champ de profil copié et aucun changement de droit VR. Si l’API refuse le jeton, l’accès ne se poursuit pas, même si le retour OIDC a réussi.
- Le bouton « Connexion » déclenche l’OIDC dès que le staging est configuré. Le retour vérifie l’identité, résout l’UUID via l’API et consulte la liste. Une session créée ouvre le lien interne autorisé, sinon le fil ; la seule route réservée existante à ce stade est la page d’accès au fil sans ses contenus.
- À confirmer en staging : acceptation de l’audience par l’API NodeWorld, URL enregistrée, validité réelle du refresh et preuve e-mail puis Discord. Aucun accès de staging n’a été utilisé.
- Renouvellement Cognito côté serveur : seulement pour une session locale présente quand le jeton d’identité expire. Conserver le refresh si Cognito ne le remplace pas ; gérer sa rotation s’il le remplace. Un refresh invalide demande une nouvelle connexion. Aucun délai fixe de 8 ou 24 h. Le renouvellement est raccordé à la base NodeFriends : chiffrement des jetons, verrou par session pendant la rotation, expiration fondée sur le client et non prolongée par une rotation.
- Les tests de navigation et de renouvellement utilisent un fournisseur de test et un PostgreSQL jetable. Ils ne constituent pas une preuve de SSO staging. La recette Cognito réelle, distincte pour e-mail et Discord, n’a pas été exécutée.

Le vrai formulaire NodeWorld et le retour OIDC sont exercés avec des comptes fictifs dans [T-16.04](t-16-04-lancer-la-demo-locale-nodeworld-et-nodefriends.md). Cette preuve ne ferme pas la recette sur Cognito et NodeWorld réels.

**Périmètre de la preuve.** Le banc local vérifie l’accès réservé, la reprise vers le lien autorisé ou le fil, la distinction admission bêta / accès VR et le refus neutre. Il ne valide pas les comptes ni les URL du fournisseur réel.

## Livrable attendu

Raccordement OIDC au client NodeFriends en staging, avec les deux parcours documentés. Ne pas considérer les comptes communs comme une preuve de SSO. Voir l’[ADR-010](../adrs/adr-010-identite-et-sso.md).
