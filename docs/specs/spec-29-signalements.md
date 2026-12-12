# SPEC-29 — Signalements

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Donner une voie de recours lorsqu’un contenu, une interaction ou un comportement paraît abusif, sans transformer le signalement en sanction automatique.

## Acteurs et préconditions

- Membre connecté qui peut atteindre la cible ou un point de signalement autorisé.
- Personne potentiellement mise en cause ; équipe habilitée chargée de traiter les signalements.
- Aucun parcours de signalement n’a été confirmé par les maquettes existantes.

## Exigences fonctionnelles

- **EF-29.1** — **Confirmé pour le MVP.** Signaler tout type de contenu depuis son point d’accès autorisé : publication, média, commentaire, profil, groupe ou message Messenger. La cible affichée est l’objet sélectionné, pas automatiquement son auteur.
- **EF-29.2** — **Confirmé pour le MVP.** Afficher la cible et demander un motif obligatoire, avec un champ de détails facultatif. Annuler avant confirmation ne transmet aucun dossier.
- **EF-29.3** — **Proposition MVP :** Après un envoi reconnu, afficher un accusé compréhensible ; la répétition de la même action ou le réessai après une réponse incertaine ne doit pas faire croire à plusieurs dossiers correspondant à une seule soumission.
- **EF-29.4** — **Proposition MVP :** Ne pas révéler l’identité du déclarant à la personne signalée dans l’interface standard. Le signalement seul ne masque pas publiquement la cible ni n’informe ses autres lecteurs.
- **EF-29.5** — **Proposition après MVP :** Proposer au déclarant un suivi ou une notification de mise à jour dont le contenu ne révèle pas la situation privée ou les sanctions précises concernant d’autres comptes.
- **EF-29.6** — **Confirmé.** Les dossiers relèvent d’une modération humaine. Le responsable retire des contenus dans son groupe ; l’équipe NodeFriends traite le hors-groupe et le grave. Le recours ne révèle pas le signalant.

**Motifs communs validés :** harcèlement ; haine ou discrimination ; violence ou menaces ; contenu sexuel ; sexualisation d’adultes ; sexualisation d’enfants ; mise en danger de mineurs ; spam ; arnaque ou usurpation d’identité ; atteinte à la vie privée ; autre.

**Messenger :** avant de confirmer l’envoi à la modération, le signalant voit le message signalé et les éléments de contexte qu’il a choisis : jusqu’à cinq autres messages de la même conversation. Aucun message non sélectionné n’est joint. Les extraits sont réservés à l’équipe de modération NodeFriends et supprimés 30 jours après la clôture définitive du dossier, après recours s’il y en a un.

## Interface et vérification

Distinguer le dépôt d’un signalement, son accusé de réception et la notification d’une décision. Présenter le recours à la personne concernée sans divulguer le signalant ni promettre de délai.

**Contrôle complémentaire · EF-29.2 · CA-29.3** — Vérifier les deux points de vue et l’orientation des cas graves vers l’équipe NodeFriends, même dans un groupe.

[Maquette de travail](../maquettes/parcours.html#signaler) · [T-29.02](../taches/t-29-02-collecter-un-motif-et-confirmer-la-prise-en-compte-sans-fuite.md) · [CT-29.3](../qualite/cas-de-test/ct-29-signalements.md#ct-29-3) · [E2E-14](../qualite/e2e/e2e-14.md)

## Parcours principaux

1. Sur une publication accessible, le membre ouvre « Signaler », vérifie qu’il s’agit de la publication et non de son auteur, choisit un motif et reçoit confirmation.
2. Le membre quitte le formulaire avant envoi. En cas d’incertitude après une tentative d’envoi, il reçoit un état distinct d’un succès confirmé.
3. Une cible disparaît entre l’ouverture du formulaire et la validation ; le résultat indique si le signalement a pu être reçu sans réafficher le contenu disparu.

## États et cas limites

| État proposé | Déclencheur | Effet attendu |
| --- | --- | --- |
| Ouvert, non envoyé | Annuler | Aucun signalement créé |
| Ouvert, non envoyé | Confirmer avec un motif autorisé | Accusé après réception reconnue |
| Envoi incertain | Réessayer | Pas de nouvelle confirmation trompeuse pour la même tentative |
| Objet indisponible | Confirmer | Résultat neutre ; prise en charge d’un dossier sans objet actif à décider |
| Reçu | Traitement autorisé | Pas de changement public sans décision distincte |

## Critères d’acceptation

- [ ] **CA-29.1** (EF-29.1) — **Étant donné** que un membre consulte une publication signalable, **quand** il ouvre le formulaire depuis ce post, **alors** la cible indiquée est le post et non le compte.
- [ ] **CA-29.2** (EF-29.2) — **Étant donné** que un formulaire est ouvert sans motif, **quand** le membre essaie de l’envoyer, **alors** il obtient une aide et aucun dossier confirmé.
- [ ] **CA-29.3** (EF-29.2) — **Étant donné** que un motif a été renseigné, **quand** le membre annule avant envoi, **alors** aucun accusé de réception n’apparaît.
- [ ] **CA-29.4** (EF-29.3) — **Étant donné** que la soumission a été reconnue puis retentée, **quand** le même acte est rejoué, **alors** l’interface ne présente pas deux signalements distincts comme s’ils avaient été voulus.
- [ ] **CA-29.5** (EF-29.4) — **Étant donné** que un dossier vient d’être reçu sans décision, **quand** la personne signalée consulte le contenu, **alors** elle n’apprend pas qui l’a signalée et l’état visible ne change pas par le seul signalement.

## Mise en œuvre

Les formulaires ouvrent un dossier privé. Pour Messenger, seuls les textes que le membre confirme après aperçu sont conservés comme preuve ; l’image d’un ancien message n’est pas recopiée. La règle de purge à 30 jours est testée séparément ; le cycle de clôture et son déclenchement dépendent de la revue et du recours (T-30).

## Points à valider

- À préciser : critères d’urgence, suivi et contenu détaillé des accusés.
- À préciser : conservation des preuves non Messenger, traitement des pièces jointes historiques et règles d’escalade.

## Références

- [Sommaire des spécifications](README.md)
- [Modération et recours](spec-30-moderation-et-recours.md)
- [Détail d’une publication](spec-05-detail-publication.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
- [ADR-018 — Groupes et modération](../adrs/adr-018-groupes-et-moderation.md)
