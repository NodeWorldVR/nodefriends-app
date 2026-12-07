# Fonctionnalités NodeFriends

[Documentation](../README.md) · [Tâches](../taches/README.md) · [Maquettes](../maquettes/README.md) · [MVP proposé](../produit/mvp.md)

Les arbitrages validés sont signalés dans les fiches ; aucun ne signifie que l’implémentation est terminée. Les détails d’exécution non décidés gardent leur statut ouvert.

Une fiche par capacité documentée dans les 42 spécifications. Les règles métier sont séparées des représentations d’interface quand les deux ont des responsabilités différentes (par exemple : écran Amis et cycle de relation). La référence est la spécification, pas le titre d’une tâche.

## Entrée, shell et usages maquettés

| Fonctionnalité | Lot indicatif |
| --- | --- |
| [F-01 · Accueil public](f-01-accueil-public.md) | Socle bêta |
| [F-02 · Navigation connectée](f-02-navigation.md) | Socle bêta |
| [F-03 · Fil d’actualité](f-03-fil-actualite.md) | MVP chronologique ; recommandations après lancement |
| [F-04 · Créer une publication](f-04-creation-publication.md) | Socle bêta |
| [F-05 · Détail d’une publication](f-05-detail-publication.md) | Socle bêta |
| [F-06 · Réactions, commentaires et partage](f-06-interactions.md) | Socle bêta |
| [F-07 · Amis](f-07-amis.md) | Socle bêta |
| [F-08 · Groupes](f-08-groupes.md) | Groupes ouverts et privés au MVP |
| [F-09 · Messagerie](f-09-messagerie.md) | MVP : conversations Messenger partagées |
| [F-10 · Profil personnel](f-10-profil.md) | Socle bêta |
| [F-11 · Paramètres : Compte](f-11-parametres-compte.md) | MVP : export et fermeture validés ; sous-options à arbitrer |
| [F-12 · Paramètres : Confidentialité](f-12-parametres-confidentialite.md) | Socle bêta |
| [F-13 · Paramètres : Notifications](f-13-parametres-notifications.md) | MVP public proposé puis extensions |
| [F-14 · Paramètres : Apparence](f-14-parametres-apparence.md) | MVP public proposé |
| [F-15 · Paramètres : Intelligence artificielle locale](f-15-parametres-ia-locale.md) | Après le lancement ; réglage disponible une fois l’affinage local prêt dans les trois modes |

## Identité, profils et contrôle des accès

| Fonctionnalité | Lot indicatif |
| --- | --- |
| [F-16 · Inscription et accès](f-16-inscription-et-acces.md) | Socle bêta sur invitation ; identité validée, SSO à recetter |
| [F-17 · Cycle de vie du compte](f-17-cycle-de-vie-compte.md) | MVP : export et fermeture NodeFriends validés |
| [F-18 · Profils publics et profils d’autres membres](f-18-profils-publics.md) | Mini-profil public validé ; profil complet à cadrer |
| [F-19 · Relations et invitations entre membres](f-19-relations-et-invitations.md) | Socle bêta |
| [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md) | Socle bêta ; Public et Amis décidés, autres audiences à arbitrer |
| [F-21 · Blocage et masquage](f-21-blocage-et-masquage.md) | Blocage validé ; masquage personnel à arbitrer |

## Publication, recherche, groupes et échanges

| Fonctionnalité | Lot indicatif |
| --- | --- |
| [F-22 · Brouillons et cycle de publication](f-22-brouillons-et-cycle-publication.md) | Socle bêta |
| [F-23 · Médias et accessibilité](f-23-medias-et-accessibilite.md) | Quatre familles au MVP, avec formats et limites validés |
| [F-24 · Recherche et découverte](f-24-recherche-et-decouverte.md) | MVP public proposé |
| [F-25 · Enregistrés et partage](f-25-enregistres-et-partage.md) | MVP public proposé |
| [F-26 · Groupes, adhésion et rôles](f-26-groupes-adhesion-et-roles.md) | Groupes ouverts et privés au MVP |
| [F-27 · Messagerie, droits et envoi](f-27-messagerie-droits-et-envoi.md) | MVP : réutilisation Messenger, REST et WebSocket |

## Notifications, sécurité produit et données

| Fonctionnalité | Lot indicatif |
| --- | --- |
| [F-28 · Centre et préférences de notifications](f-28-notifications-centre-et-preferences.md) | MVP interne ; canaux externes à prioriser |
| [F-29 · Signalements](f-29-signalements.md) | Bêta fermée puis MVP public proposé |
| [F-30 · Modération et recours](f-30-moderation-et-recours.md) | Modération humaine et recours simple au MVP |
| [F-31 · Prévention des abus](f-31-lutte-contre-les-abus.md) | Socle de confiance avant ouverture |
| [F-32 · Accessibilité et états transversaux](f-32-accessibilite-et-etats-transversaux.md) | Transverse dès la bêta |
| [F-33 · Données personnelles et portabilité](f-33-donnees-et-portabilite.md) | MVP : export avant fermeture et annulation pendant 30 jours |

## Fonctionnement avancé et règles transversales

| Fonctionnalité | Lot indicatif |
| --- | --- |
| [F-34 · Vies des commentaires et des réactions](f-34-commentaires-et-reactions.md) | Socle bêta puis extensions |
| [F-35 · Composition du fil et cohérence des vues](f-35-composition-du-fil.md) | MVP chronologique ; recommandation ultérieure |
| [F-36 · Shorts : lecture, éligibilité et retour](f-36-shorts-lecture-et-publication.md) | Shorts au MVP ; critères média validés |
| [F-37 · Première utilisation et démarrage à vide](f-37-parcours-de-demarrage.md) | Socle bêta sur invitation |
| [F-38 · Rôles, exploitation et suivi des actions sensibles](f-38-roles-et-exploitation.md) | Socle de confiance avant ouverture |
| [F-39 · Liens directs, états d’accès et navigation](f-39-liens-et-perte-acces.md) | Socle bêta ; lecture Public hors session validée |
| [F-40 · Découverte sociale et mentions](f-40-decouverte-sociale-et-mentions.md) | MVP pour la découverte ; extensions non retenues par défaut |
| [F-41 · IA locale : disponibilité, choix et indisponibilité](f-41-ia-locale-cycle-et-garde-fous.md) | Après le lancement ; réglage disponible une fois l’affinage local prêt dans les trois modes |
| [F-42 · Édition, retrait et changements d’audience](f-42-edition-et-retrait-publication.md) | MVP public proposé |
