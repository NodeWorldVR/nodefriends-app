# ADR-018 · Adhésion aux groupes et modération humaine

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-07

## Contexte

NodeFriends doit proposer des groupes ouverts et privés, avec des droits distincts. Les signalements doivent pouvoir être examinés et les sanctions contestées.

## Décision

Les groupes **ouverts** se rejoignent directement ; les groupes **privés**, sur demande ou invitation. Les groupes privés peuvent apparaître dans Découvrir, sans exposer leurs publications aux non-membres. Dans les deux cas, seuls les membres publient ; les responsables gèrent les admissions. Quitter ne supprime pas automatiquement les propres publications précédentes.

Tout membre bêta peut créer un groupe et en devient responsable : nom et visibilité obligatoires, description et couverture facultatives, image neutre en l’absence de couverture. Les publications d’un groupe ouvert sont lisibles par tout membre NodeFriends connecté, mais ne figurent dans son fil via ce groupe qu’après adhésion.

La modération est humaine. Les responsables retirent du contenu de leur propre groupe ; l’équipe NodeFriends traite le hors-groupe et les situations graves. Elle seule peut suspendre l’accès à NodeFriends. Un recours simple est disponible au MVP, sans révéler l’identité du signalant.

## Diagramme

```mermaid
flowchart LR
  G{"Type de groupe"} -->|Ouvert| O["Adhésion directe"]
  G -->|Privé| P["Demande ou invitation"]
  O --> L["Lecture : membre NodeFriends connecté"]\n  O --> M["Publication réservée aux membres"]
  P --> M
  R{"Signalement"} -->|Groupe| H["Responsable du groupe"]
  R -->|Hors groupe ou grave| T["Équipe NodeFriends"]
  T --> A["Réexamen sur recours"]
```

## Alternatives étudiées

Ne lancer que des groupes privés, ne proposer qu’une adhésion sur invitation et reporter le recours n’ont pas été retenus.

## Conséquences et validation

Vérifier la différence entre découverte, lecture et publication, puis le départ d’un membre. Recetter le retrait dans son propre groupe, le refus d’une action hors périmètre, la revue par l’équipe et le recours sans révéler le signalant. Une suspension de NodeFriends ne décide pas d’une suspension dans les autres services.

## Points ouverts

Rôles détaillés, procédure de recours et délais, équipe de garde et critères d’escalade.

## Références

- [SPEC-26 · Adhésion et rôles](../specs/spec-26-groupes-adhesion-et-roles.md)
- [SPEC-30 · Modération](../specs/spec-30-moderation-et-recours.md)
