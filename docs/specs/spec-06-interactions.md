# SPEC-06 — Réactions, commentaires et partage

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Distinguer l’aperçu d’une interaction du moment où elle est confirmée.

## Acteurs et préconditions

- Membre autorisé à consulter la publication.

## Exigences fonctionnelles

- **EF-06.1** — Le fil Classique présente un sélecteur de réactions sur le premier post dans la maquette dédiée. « J’adore » est survolé, pas encore appliqué.
- **EF-06.2** — Le détail propose aimer, commenter, partager et enregistrer. Les commentaires affichent leur auteur et les actions visibles « J’aime » et « Répondre ».
- **EF-06.3** — Le champ « Écrire un commentaire… » permet de préparer une réponse sans lui donner l’apparence d’un commentaire déjà envoyé.

- **EF-06.4** — **Confirmé.** Six réactions sont disponibles : J’adore, J’aime, Haha, Waouh, Triste, En colère. Chaque membre autorisé à voir la publication peut y appliquer une seule réaction, la remplacer ou la retirer. Prévisualiser le choix au survol ou au focus n’applique rien.

- **EF-06.5** — **Confirmé.** Les nouveaux commentaires sont fermés par défaut. L’auteur peut les ouvrir à ses amis ou à tous les membres connectés autorisés à voir la publication, sans élargir l’audience du post. Les commentaires déjà publiés restent lisibles par le même public que le post, y compris sans compte pour un post Public, même après fermeture des nouveaux envois.

- **EF-06.6** — **Confirmé.** Réponses à un seul niveau. Un membre peut modifier ou retirer son propre commentaire ; un texte retiré qui a des réponses est remplacé par « Commentaire supprimé ».

- **EF-06.7** — **Confirmé.** Les commentaires et les réponses proposent uniquement « J’aime ». Un lecteur connecté autorisé à voir le commentaire ou la réponse peut ajouter ou retirer son J’aime, même si les nouveaux envois sont fermés. Un commentaire retiré ne reçoit plus de J’aime.

- **EF-06.8** — **Confirmé.** Le partage transmet le lien de la publication d’origine, par copie ou via le menu natif si disponible. Un membre peut aussi repartager dans Classique tel quel ou avec un texte. Le repartage est visible de son auteur et de ses amis seulement s’ils ont déjà le droit de consulter l’original ; si ce droit disparaît, le repartage entier disparaît de leur fil. Le lien et le repartage n’élargissent jamais l’audience d’origine.

- **EF-06.9** — **Confirmé.** Enregistrés est une seule liste privée au MVP, sans collections. Seul le membre qui a enregistré une publication peut retrouver ou retirer sa référence. Une publication devenue inaccessible ne figure plus dans la liste tant que son droit de lecture n’est pas rétabli. Enregistrer ne crée pas de copie et n’élargit pas son audience.

## Interface et vérification

Utiliser le même cœur et le libellé « Réagir » dans le fil, le profil et le détail. Ouvrir la palette au clic, au toucher et par Entrée. Distinguer aperçu, focus et choix appliqué. Échap ferme sans modifier le choix. Garder la cible de réponse et le champ visibles au-dessus du clavier virtuel.

**Contrôle complémentaire · EF-06.1 · CA-06.1** — Annuler au clavier puis sélectionner et retirer une réaction avec annonce du résultat. Après échec de « Envoyer le commentaire », garder la saisie et réessayer sans doublon.

[Maquette de travail](../maquettes/parcours.html#detail) · [T-06.01](../taches/t-06-01-integrer-le-selecteur-avec-apercu-et-confirmation-separes.md) · [CT-06.1](../qualite/cas-de-test/ct-06-interactions.md#ct-06-1) · [E2E-16](../qualite/e2e/e2e-16.md)

## Parcours principaux

1. Le membre ouvre le sélecteur de réactions, prévisualise un choix et le confirme ou ferme le sélecteur.
2. Le membre écrit un commentaire et lance son envoi depuis le détail.

## États et cas limites

- À concevoir : aucun commentaire, échec d’envoi, accès retiré. Le geste mobile d’ouverture du sélecteur n’est pas montré dans la maquette validée.
- La présence d’une action Partager ou Enregistrer ne valide pas ses sous-écrans.

## Critères d’acceptation

- [ ] **CA-06.1** — Survoler « J’adore » ne modifie ni la réaction ni le compteur.
- [ ] **CA-06.2** — Une réponse non envoyée n’apparaît pas dans la liste ; le partage ne modifie pas l’audience du post.

## Points à valider

- Collections après le MVP : non définies.

## Références

- [Sommaire des spécifications](README.md)
- [Réaction en cours PC](../maquettes/NodeFriends-reaction-pc-menu-pleine-hauteur.webp)
- [Détail d’une publication PC](../maquettes/NodeFriends-detail-publication-pc.webp)
- [Détail d’une publication mobile](../maquettes/NodeFriends-detail-publication-mobile.webp)
- [Complément : SPEC-34 — Vies des commentaires et des réactions](spec-34-commentaires-et-reactions.md)
- [Complément : SPEC-40 — Découverte sociale et mentions](spec-40-decouverte-sociale-et-mentions.md)
