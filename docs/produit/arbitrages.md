# Registre des arbitrages

[Sommaire produit](README.md) · [Périmètre MVP](mvp.md)

Décisions produit révisées le 7 décembre 2026. **Validé** vaut pour le périmètre indiqué ; une précision non tranchée ne doit pas être inventée. **Partiellement validé** distingue une direction actée d’un détail qui bloque encore une partie du travail.

| ID | Statut | Décision | À préciser ou à vérifier | ADR |
| --- | --- | --- | --- | --- |
| A-01 | Validé | Lecture des posts Public sans compte. Accès en lecture distinct de l’indexation et des interactions. | Indexation et aperçus externes. | [ADR-015](../adrs/adr-015-publication-et-visibilite.md) |
| A-02 | Validé | Compte commun géré par NodeWorld VR, SSO au MVP via OIDC/Cognito, client NodeFriends dédié et déconnexion locale. | Vérifier e-mail et Discord en staging ; autres paramètres de session ouverts. | [ADR-010](../adrs/adr-010-identite-et-sso.md) |
| A-03 | Validé | Fin d’amitié, nouveaux messages et demandes interdits, profils et publications masqués entre comptes connectés, même dans un groupe commun. Historique en lecture seule ; pas de rétablissement automatique de l’amitié. | Propager effectivement le blocage côté Messenger ; un visiteur anonyme reste hors de cette relation. | [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md) |
| A-04 | Validé | Au lancement, fil chronologique : posts propres, amis et groupes rejoints, selon droits et formats. Ensuite, mise en avant selon contenus regardés et centres d’intérêt, sans masquer le reste. | Seuil et qualité des données, signaux, pondérations et rétention. | [ADR-016](../adrs/adr-016-fil-et-recommandations.md) |
| A-05 | Partiellement validé | Photos, musique, vidéos classiques et Shorts au MVP. | Formats et encodages, poids, durées et nombre maximum de médias non fixés. | [ADR-020](../adrs/adr-020-medias-du-mvp.md) |
| A-06 | Validé | Même historique et règles que Messenger via API/WebSocket existants. Échange direct entre amis, demande entre non-amis et conversation déjà acceptée utilisable après la fin de l’amitié, sauf blocage. | Vérifier cohérence des droits et des événements dans les deux clients. | [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md) |
| A-07 | Validé | Deux types de groupes au MVP. Ouvert : adhésion directe ; privé : demande ou invitation et publications réservées aux membres. Seuls les membres publient ; départ sans suppression automatique des anciens posts. | Accès aux posts de groupes ouverts pour les non-membres, rôles détaillés. | [ADR-018](../adrs/adr-018-groupes-et-moderation.md) |
| A-08 | Validé | Modération humaine ; responsables limités à leur groupe, équipe NodeFriends pour le hors-groupe, les cas graves et la suspension d’accès. Recours simple au MVP sans exposer le signalant. | Procédure, délais et équipe opérationnelle. | [ADR-018](../adrs/adr-018-groupes-et-moderation.md) |
| A-09 | Validé | Export NodeFriends avant fermeture. Retrait du profil, posts, commentaires et accès lors de la fermeture ; délai d’annulation de 30 jours. Compte NodeWorld et historique Messenger inchangés. | Format d’export, modalité d’annulation et rétention. | [ADR-019](../adrs/adr-019-fermeture-et-beta.md) |
| A-10 | Partiellement validé | Premier usage : affinage local et facultatif de la mise en avant dans Classique, Galerie et Shorts, sans masquer de contenu. Aucun repli cloud. | Date d’affichage du réglage, données exactes et paramètres d’affinage. | [ADR-016](../adrs/adr-016-fil-et-recommandations.md) |
| A-11 | Validé | Audience Amis par défaut. Mini-profil public : nom affiché, pseudo, avatar. Bio et autres infos non publiques, sans empêcher la lecture des posts Public. | Droits détaillés sur le profil complet et champs facultatifs. | [ADR-015](../adrs/adr-015-publication-et-visibilite.md) |
| A-12 | Validé | Bêta sur invitation, y compris si le compte attend encore l’accès au jeu VR. Invitation NodeFriends distincte de l’admission au jeu. | Organisation du canal d’aide et modalités d’invitation. | [ADR-019](../adrs/adr-019-fermeture-et-beta.md) |

**Architecture :** voir le [registre des ADR](../adrs/README.md). L’hébergeur, le fournisseur S3, les versions précises et la licence restent ouverts. La recommandation n’est pas à réaliser comme condition du fil initial.
