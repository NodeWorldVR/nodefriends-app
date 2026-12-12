# ADR-018 · Adhésion aux groupes et modération humaine

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-07

## Contexte

NodeFriends doit proposer des groupes ouverts et privés, avec des droits distincts. Les signalements doivent pouvoir être examinés et les sanctions contestées.

## Décision

Les groupes **ouverts** se rejoignent directement ; les groupes **privés**, sur demande ou invitation. Les groupes privés peuvent apparaître dans Découvrir, sans exposer leurs publications aux non-membres. Dans les deux cas, seuls les membres publient ; les responsables gèrent les admissions. Quitter ne supprime pas automatiquement les propres publications précédentes.

Tout membre bêta peut créer un groupe et en devient responsable : nom et visibilité obligatoires, description et couverture facultatives, image neutre en l’absence de couverture. Les publications d’un groupe ouvert sont lisibles par tout membre NodeFriends connecté, mais ne figurent dans son fil via ce groupe qu’après adhésion.

Le responsable d’un groupe privé peut inviter nominativement un membre NodeFriends en collant son lien de profil NodeWorld, même hors amis. Le destinataire accepte ou refuse depuis Groupes → Invitations. Le responsable peut aussi créer et révoquer un lien d’invitation à usage unique, valable sept jours ; il ne donne accès qu’après acceptation explicite par un membre NodeFriends connecté.

Dans un groupe, le post reprend la visibilité du groupe et n’a pas de sélecteur Amis/Public. Seuls les adhérents peuvent publier et recevoir les contributions du groupe dans leur fil. Un membre NodeFriends connecté non adhérent peut lire le contenu d’un groupe ouvert via sa fiche ou un lien direct. Pour un groupe privé, l’adhésion actuelle est obligatoire, y compris pour un ancien auteur. Aucun visiteur sans compte ne lit une publication de groupe ; le blocage reste prioritaire.

La modération est humaine. Les responsables retirent du contenu de leur propre groupe ; l’équipe NodeFriends traite le hors-groupe et les situations graves. Elle seule peut suspendre l’accès à NodeFriends. Un recours simple est disponible au MVP, sans révéler l’identité du signalant.

Les admins NodeWorld VR font partie de l’équipe de modération NodeFriends. Seuls ces admins accèdent à l’écran privé pour ajouter ou retirer un modérateur local identifié par son UUID NodeWorld. Le serveur lit le statut admin de `GET /auth/session` côté NodeWorld ; le registre de droits locaux reste dans PostgreSQL NodeFriends. Aucun droit n’est ajouté dans NodeWorld VR et aucune invitation bêta n’est créée par cet écran.

Au MVP, tous les types de contenu peuvent être signalés. Sur Messenger, joindre uniquement le message signalé et jusqu’à cinq autres messages choisis dans la même conversation, après aperçu et confirmation par le signalant. Seule l’équipe de modération NodeFriends peut consulter les extraits. Les preuves textuelles du dossier Messenger sont chiffrées et à effacer 30 jours après clôture définitive, recours inclus ; l’historique non sélectionné ne fait pas partie du dossier.

**Routage MVP confirmé.** Le responsable traite uniquement les signalements ordinaires visant une publication, un média ou un commentaire de son propre groupe. La file NodeFriends reçoit les signalements hors groupe, les groupes signalés en tant que tels, les messages privés, ainsi que tout cas marqué « Violence ou menaces », « Sexualisation d’enfants » ou « Mise en danger de mineurs ». Un responsable peut transmettre un dossier de sa file à l’équipe NodeFriends ; il sort alors de la file du groupe. Le transfert ne modifie ni le contenu ni son audience.

**Mesures MVP confirmées.** Une décision motivée et confirmée peut classer sans suite, masquer de façon réversible uniquement la publication, le média ou le commentaire visé, ou suspendre localement le compte identifié. Les responsables ne masquent que dans leur groupe ; l’équipe NodeFriends seule peut suspendre et lever une suspension. Une suspension est temporaire (durée choisie) ou sans échéance, jusqu’à levée manuelle. Ni l’accès VR, ni le compte NodeWorld, ni les autres contenus ne sont modifiés par extension.

**Recours MVP confirmé.** Le membre visé dispose de 30 jours à compter de la décision pour déposer un seul recours dans NodeFriends, depuis l’état du compte. L’équipe NodeFriends le réexamine : une autre personne que l’auteur de la décision initiale, distincte du membre visé, motive le maintien ou l’annulation. Le recours ne suspend pas la mesure ; une suspension temporaire peut expirer entre-temps. Un rétablissement enlève seulement le masquage de cette décision, sans modifier l’audience d’origine ni les autres mesures.

Les extraits Messenger restent disponibles à l’équipe habilitée au plus 30 jours après clôture définitive, puis la maintenance les purge. Les dossiers sans recours sont clôturés à l’échéance de contestation, et les dossiers contestés au prononcé du réexamen.

## Application à l’interface

Présenter les invitations avant la liste et distinguer demande en attente et adhésion. Séparer accusé de signalement et décision. Proposer le recours sans révéler le signalant.

[Maquette de travail](../maquettes/parcours.html#signaler)

## Diagramme

```mermaid
flowchart LR
  G{"Type de groupe"} -->|Ouvert| O["Adhésion directe"]
  G -->|Privé| P["Demande ou invitation"]
  O --> L["Lecture : membre NodeFriends connecté"]
  O --> M["Publication et fil réservés aux adhérents"]
  P --> N["Invitation nominative via profil ou lien révocable à usage unique"]
  N --> O2["Acceptation explicite du membre connecté"]
  P -->|Admission confirmée| M
  D["Messenger : message signalé et contexte choisi"] --> R{"Signalement"}
  R -->|Contenu ordinaire du groupe| H["Responsable du groupe"]
  H -->|Transfert manuel| T["Équipe NodeFriends"]
  R -->|Hors groupe, groupe entier, privé ou grave| T
  T --> S["Suspension NodeFriends temporaire ou jusqu’à levée"]
  T --> A["Recours unique sous 30 jours ; autre modérateur"]
  A --> Z["Clôture définitive ; purge des extraits Messenger à J+30"]
  W["Admin NodeWorld VR confirmé par l’API"] --> T
  W --> E["Écran privé de gestion des modérateurs"]
  E --> B["Registre local NodeFriends"]
  B --> T
```

## Alternatives étudiées

Ne lancer que des groupes privés, ne proposer qu’une adhésion sur invitation et reporter le recours n’ont pas été retenus.

## Conséquences et validation

Vérifier la différence entre découverte, lecture et publication, puis le départ d’un membre. Recetter le retrait dans son propre groupe, le refus d’une action hors périmètre, la revue par l’équipe et le recours sans révéler le signalant. Une suspension de NodeFriends ne décide pas d’une suspension dans les autres services.

## Points ouverts

Droits de traitement détaillés, équipe de garde et règles générales de conservation hors extraits Messenger.

## Références

- [SPEC-26 · Adhésion et rôles](../specs/spec-26-groupes-adhesion-et-roles.md)
- [SPEC-29 · Signalements](../specs/spec-29-signalements.md)
- [SPEC-30 · Modération](../specs/spec-30-moderation-et-recours.md)
- [SPEC-38 · Habilitations et exploitation](../specs/spec-38-roles-et-exploitation.md)
