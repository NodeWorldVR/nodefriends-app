# ADR-023 · Reprise d’une rédaction après expiration de session

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-09

## Contexte

Une session peut expirer pendant la rédaction. Une reprise ne doit ni divulguer un texte à un autre compte, ni soumettre un écrit à l’insu de son auteur.

## Décision

NodeFriends garde la rédaction en mémoire de l’onglet, sans l’écrire dans le stockage du navigateur, l’historique ni la base de données. Le périmètre couvre création et modification d’une publication, commentaires, réponses, rédaction dans Messenger et signalements. Le brouillon enregistré explicitement reste un mécanisme distinct.

Quand une reconnexion est nécessaire, l’utilisateur peut ouvrir la connexion dans un autre onglet et choisir de reprendre dans l’onglet d’origine. La même identité NodeFriends doit être vérifiée. Un autre compte, la fermeture de l’onglet ou l’abandon effacent la saisie non enregistrée. Rien n’est envoyé automatiquement. Un envoi Messenger au résultat incertain reste distinct d’une expiration : ne pas considérer l’absence de retour comme un échec certain.

Pour un signalement Messenger, le motif, le texte du signalant et les identifiants sélectionnés peuvent être repris. La page recharge les messages encore autorisés ; aucun extrait et aucune signature de confirmation ne sont repris depuis l’ancienne présentation. Les messages retirés de la sélection sont annoncés. La confirmation est liée à la session qui a produit l’aperçu. Il faut regénérer l’aperçu et le confirmer, même si tous les messages sont encore accessibles.

## Diagramme

```mermaid
flowchart LR
  A["Rédaction en mémoire de l’onglet"] --> E["Session à renouveler"]
  E --> C{"Compte reconnecté"}
  C -->|"Même compte"| R["Recharger la page et revérifier les droits"]
  C -->|"Autre compte ou abandon"| X["Effacer la saisie non enregistrée"]
  R --> F["Restituer les champs autorisés"]
  F -->|"Signalement Messenger"| P["Nouvel aperçu et confirmation"]
  F -->|"Autre rédaction"| M["Retour au formulaire, sans envoi"]
```

## Conséquences

- Une publication modifiée ailleurs reste protégée par sa révision ; restaurer la saisie ne force pas l’écriture.
- Le serveur vérifie à nouveau la session, l’identité et les droits à la soumission. Une panne de vérification ne déclenche aucun envoi.
- La reprise garde l’avertissement et le verrou si l’envoi Messenger précédent n’a pas été confirmé. La première recette locale simule la création d’une nouvelle session ; elle ne vérifie pas Cognito en staging ou sur un appareil réel.

## Références

- [SPEC-32 · Accessibilité et états transversaux](../specs/spec-32-accessibilite-et-etats-transversaux.md)
- [ADR-010 · Compte commun et SSO](adr-010-identite-et-sso.md)
- [E2E-26 · Reprise de rédaction](../qualite/e2e/e2e-26.md)
