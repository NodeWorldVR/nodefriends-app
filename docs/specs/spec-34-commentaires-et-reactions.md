# SPEC-34 — Vies des commentaires et des réactions

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Éviter qu’un aperçu, un nouvel essai ou le retrait d’un commentaire produise un résultat ambigu.

## Acteurs et préconditions

Membre autorisé à voir le post ; auteur du commentaire ; auteur du post ; modérateur habilité (rôle proposé).

## Exigences fonctionnelles

- **EF-34.1** — **Confirmé.** Le sélecteur Classique montre une réaction en cours (« J’adore » survolée). Ni le survol ni le déplacement du focus ne confirment un choix.
- **EF-34.2** — **Confirmé.** La page de détail montre un champ de commentaire et des actions « J’aime » et « Répondre » sous les commentaires.
- **EF-34.3** — **Confirmé.** Six réactions sont disponibles : J’adore, J’aime, Haha, Waouh, Triste, En colère. Chaque membre autorisé à voir la publication peut y appliquer une seule réaction, la remplacer ou la retirer. Prévisualiser le choix au survol ou au focus n’applique rien. Un nouvel essai du même choix ne crée pas une seconde réaction.
- **EF-34.4** — **Confirmé.** Un commentaire publié est distinct de la saisie non envoyée. Son auteur peut le modifier ou le retirer. Une réponse ne peut pas recevoir de réponse. Si un commentaire retiré a des réponses, remplacer son texte par « Commentaire supprimé » et conserver les réponses existantes.
- **EF-34.5** — **Proposition après MVP.** Les réponses au-delà du premier niveau et l’historique public des modifications sont hors MVP. Les mentions avec contrôle d’accès sont incluses dès le MVP et détaillées dans SPEC-40. Les fils imbriqués au-delà du premier niveau ne sont pas inclus au MVP.

- **EF-34.6** — **Confirmé.** Les nouveaux commentaires sont fermés par défaut. L’auteur peut les ouvrir à ses amis ou à tous les membres connectés autorisés à voir la publication, sans élargir l’audience du post. Les commentaires déjà publiés restent lisibles par le même public que le post, y compris sans compte pour un post Public, même après fermeture des nouveaux envois.

- **EF-34.7** — **Confirmé.** Les commentaires et les réponses proposent uniquement « J’aime ». Un lecteur connecté autorisé à voir le commentaire ou la réponse peut ajouter ou retirer son J’aime, même si les nouveaux envois sont fermés. Un commentaire retiré ne reçoit plus de J’aime.

- **EF-34.8** — **Confirmé.** Un lecteur autorisé et connecté peut réagir à un post de groupe, l’enregistrer en privé, ou partager son lien sans changer sa visibilité. Le repartage dans le fil personnel n’est pas proposé. Seuls les adhérents peuvent écrire un commentaire si l’auteur a ouvert les envois. La lecture des commentaires suit les droits du post.

## Parcours principaux

1. Dans Classique, ouvrir le sélecteur sans agir, fermer, puis ouvrir et choisir explicitement une réaction.
2. Dans le détail, rédiger un commentaire, envoyer, et vérifier qu’il apparaît une seule fois après confirmation.
3. Consulter les réponses, puis vérifier le résultat lorsque le commentaire d’origine ne peut plus être affiché.

## États et cas limites

- Sélecteur : fermé → aperçu → confirmé ou annulé. Commentaire : saisie → envoi → envoyé ou échec ; aucun délai ni affichage optimiste imposé.
- Si le post devient inaccessible pendant la saisie ou après ouverture du sélecteur, arrêter l’action sans divulguer les éléments désormais masqués.
- Lorsqu’un post n’a aucun commentaire, montrer une absence de contenu distincte d’un problème de chargement.

## Critères d’acceptation

- [ ] **CA-34.1** — Étant donné un post sans réaction du membre, quand celui-ci survole « J’adore » et ferme le sélecteur, alors son choix et le compteur restent inchangés.
- [ ] **CA-34.2** — Étant donné une réaction appliquée, quand le membre la remplace, alors une seule réaction du membre est comptabilisée.
- [ ] **CA-34.3** — Étant donné un envoi refusé, quand le membre revient au champ, alors le texte non confirmé est distinct des commentaires effectivement envoyés (proposition).
- [ ] **CA-34.4** — Étant donné un post devenu inaccessible, quand le membre confirme une réaction depuis un écran ancien, alors l’action ne s’applique pas (proposition).
- [ ] **CA-34.5** — Étant donné un commentaire retiré, quand un membre ouvre son ancien lien, alors le texte retiré n’est pas montré ; les réponses restent accessibles sous « Commentaire supprimé » s’il en existe.

- [ ] **CA-34.6** — Un lecteur connecté peut ajouter ou retirer un seul J’aime sur un commentaire ou une réponse. Une fermeture des nouveaux envois ne bloque pas cette action ; un invité ne peut pas aimer, et un commentaire supprimé ne peut plus être aimé.

## Points à valider

- Choix de fermeture et de sélection sur mobile et au clavier ; règles de mentions, prévention des répétitions et contraintes de contenu.

## Références

- [Sommaire des spécifications](README.md)
- [SPEC-06 : interactions](spec-06-interactions.md)
- [SPEC-05 : detail publication](spec-05-detail-publication.md)
- [SPEC-20 : droits et audiences](spec-20-droits-et-audiences.md)
- [SPEC-30 : moderation et recours](spec-30-moderation-et-recours.md)
