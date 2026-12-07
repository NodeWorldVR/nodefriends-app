# ADR-009 · Rendre NodeFriends libre et open source

- **Statut :** Validé (objectif de distribution)
- **Date :** 2026-12-07

## Contexte

Nicolas veut un réseau social dont chacun puisse consulter la conception pour mieux comprendre le produit. La page d’accueil reste destinée au grand public.

## Décision

NodeFriends est prévu comme un projet libre et open source. La page publique expose un accès GitHub discret en pied de page (emplacement des maquettes validées). Elle ne remplace pas l’appel à créer un compte par un bouton « Voir le code source ».

## Diagramme

```mermaid
flowchart LR
  A["Accueil public NodeFriends"] --> B["Créer un compte"]
  A --> C["Lien GitHub en pied de page"]
  C --> D["Code source du projet"]
```

## Alternatives étudiées

Un bouton « Voir le code source » mis en avant a été écarté à la demande de Nicolas. Le lien GitHub préserve un accès visible sans détourner le parcours principal.

## Conséquences et validation

Vérifier dans les maquettes PC et mobiles que l’action principale reste « Créer un compte » et que le lien GitHub est distinct. Cet ADR confirme l’objectif et le placement ; il ne signifie pas qu’un dépôt a été publié ni qu’une licence particulière a été choisie.

## Points ouverts

Quelle licence attribuer au code et, le cas échéant, aux contenus ou à la documentation distribués avec lui ?

## Références

- [Spécification : Accueil public](../specs/spec-01-accueil-public.md)
