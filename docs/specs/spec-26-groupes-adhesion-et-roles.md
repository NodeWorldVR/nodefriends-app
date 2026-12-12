# SPEC-26 — Groupes, adhésion et rôles

## Objectif
Définir un parcours d’invitation et de participation sans confondre découverte d’un groupe et accès à ses contenus.

## Acteurs et préconditions
Membre NodeFriends connecté, invité, membre d’un groupe et personne chargée de sa gestion. Les rôles et pouvoirs ci-dessous sont une proposition, pas un acquis des maquettes.

## Exigences fonctionnelles
- **EF-26.1 — Confirmé.** **Groupes** propose **Mes groupes**, **Découvrir**, **Rechercher un groupe**, **Ouvrir**, la création et les invitations en attente.
- **EF-26.2 — Confirmé.** L’adhésion à un groupe ouvert est directe. Un groupe privé se rejoint sur demande approuvée ou invitation ; les responsables gèrent les admissions.
- **EF-26.3 — Confirmé.** Un groupe privé est découvrable mais ses publications ne sont lisibles que par ses membres, même si le lecteur dispose d’un lien direct.
- **EF-26.4 — Confirmé.** Seuls les membres publient dans un groupe, ouvert ou privé. Les responsables gèrent les admissions et la modération locale dans la portée de la SPEC-30.
- **EF-26.5 — Confirmé.** Quitter un groupe met fin à l’adhésion, sans effacer automatiquement les anciens posts. Dans un groupe privé, le membre parti perd l’accès aux publications réservées.
- **EF-26.6 — Après MVP, proposition.** Les rôles intermédiaires, la délégation et le transfert de propriété restent à cadrer séparément.

- **EF-26.7** — **Confirmé.** Tout membre admis à la bêta peut créer un groupe et en devient responsable. Le nom et le type Ouvert/Privé sont obligatoires. La description et la couverture sont facultatives. En l’absence de couverture, afficher l’image neutre.
- **EF-26.8** — **Confirmé.** Les publications d’un groupe ouvert sont lisibles par tous les membres NodeFriends connectés, même sans adhésion. Un visiteur déconnecté n’y a pas accès. Il faut être membre du groupe pour y publier et retrouver ses posts dans son fil.

- **EF-26.9** — **Confirmé.** Le responsable d’un groupe privé peut inviter nominativement un membre NodeFriends en collant son lien de profil NodeWorld, même hors amis. Le destinataire accepte ou refuse depuis Groupes → Invitations. Le responsable peut aussi créer et révoquer un lien d’invitation à usage unique, valable sept jours ; il ne donne accès qu’après acceptation explicite par un membre NodeFriends connecté.

- **EF-26.10 — Confirmé.** Dans un groupe, le post reprend la visibilité du groupe et n’a pas de sélecteur Amis/Public. Seuls les adhérents peuvent publier et recevoir les contributions du groupe dans leur fil. Un membre NodeFriends connecté non adhérent peut lire le contenu d’un groupe ouvert via sa fiche ou un lien direct. Pour un groupe privé, l’adhésion actuelle est obligatoire, y compris pour un ancien auteur. Aucun visiteur sans compte ne lit une publication de groupe ; le blocage reste prioritaire.

- **EF-26.11 — Confirmé.** Un lecteur autorisé et connecté peut réagir à un post de groupe, l’enregistrer en privé, ou partager son lien sans changer sa visibilité. Le repartage dans le fil personnel n’est pas proposé. Seuls les adhérents peuvent écrire un commentaire si l’auteur a ouvert les envois. La lecture des commentaires suit les droits du post.

## Parcours principaux
1. Ouvrir **Groupes** ; choisir **Mes groupes** ou **Découvrir** et filtrer par nom.
2. Depuis **Invitations**, consulter les invitations, puis accepter ou refuser dans le parcours proposé.
3. Ouvrir le groupe accepté dans **Mes groupes**. L’action **Créer un groupe** existe dans la maquette ; le formulaire applique les champs validés d’EF-26.7.

## États et cas limites
| Relation | Transition | Résultat attendu |
| --- | --- | --- |
| Pas d’adhésion | Adhésion à un groupe ouvert | Adhésion directe |
| Pas d’adhésion | Demande pour un groupe privé | Attente d’approbation du responsable |
| Pas d’adhésion | Invitation reçue | Invitation en attente, aucun accès réservé créé |
| Invitation en attente | Acceptation valide | Ajout unique à **Mes groupes**, accès membre |
| Invitation en attente | Refus ou retrait | Plus de demande active ; aucun accès accordé |
| Membre | Départ du groupe | Retrait des accès réservés et de l’entrée de membre ; anciens posts non supprimés automatiquement |

| Opération | Non-membre | Membre | Gestionnaire |
| --- | --- | --- | --- |
| Voir les contributions d’un groupe privé | Non | Oui | Oui |
| Publier dans le groupe | Non | Oui | Oui si le responsable est membre |
| Répondre à sa propre invitation valide | Oui | Sans objet | Sans objet |
| Gérer les admissions | Non | Non | Oui |
| Accorder des droits de gestion | Non | Non | À arbitrer |

## Critères d’acceptation
- **CA-26.1 (EF-26.1)** Étant donné l’écran **Groupes**, quand on change d’onglet, alors **Mes groupes** et **Découvrir** sont distincts.
- **CA-26.2 (EF-26.2)** Étant donné une invitation valide, quand son destinataire l’accepte deux fois, alors l’adhésion ne figure qu’une fois et l’invitation n’est plus en attente.
- **CA-26.3 (EF-26.2)** Étant donné une invitation retirée, quand son ancien destinataire tente de l’accepter, alors il reste non membre.
- **CA-26.4 (EF-26.3)** Étant donné un groupe restreint découvrable, quand un non-membre ouvre un lien vers une contribution réservée, alors il ne voit pas son contenu.
- **CA-26.5 (EF-26.4/EF-26.5)** Étant donné une adhésion terminée, quand la personne actualise le groupe et sa liste, alors les contributions réservées et l’entrée membre ne sont plus accessibles.
- [ ] **CA-26.6** — Étant donné un non-membre autorisé à rejoindre un groupe ouvert, quand il rejoint le groupe, alors il est membre sans étape d’approbation.
- [ ] **CA-26.7** — Étant donné un non-membre qui demande à intégrer un groupe privé, quand le responsable approuve sa demande, alors il devient membre et peut lire et publier dans le groupe.
- [ ] **CA-26.8** — Étant donné un membre qui a publié dans son groupe puis le quitte, quand un autre membre autorisé ouvre l’ancien post, alors le seul départ de l’auteur ne l’a pas retiré.

## Points à valider

- Attribution ou révocation des rôles, visibilité des fiches de groupe, exclusion et maquettes détaillées.


## Références
Maquette « Groupes » ; [recherche et découverte](spec-24-recherche-et-decouverte.md) ; [enregistrés et partage](spec-25-enregistres-et-partage.md).
- [ADR-018 — Groupes et modération](../adrs/adr-018-groupes-et-moderation.md)