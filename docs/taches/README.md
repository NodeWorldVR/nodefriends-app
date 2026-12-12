# Tâches NodeFriends

[Documentation](../README.md) · [Fonctionnalités](../fonctionnalites/README.md) · [Arbitrages](../produit/arbitrages.md)

**127 tâches de réalisation, cadrage ou recette, plus 13 fiches de décision : toutes validées (dont l’identité et le socle technique).** Chaque fichier indique le résultat attendu, les prérequis, le lot indicatif et les critères ou exigences à vérifier. Les choix de socle et les arbitrages validés sont documentés dans leurs ADR ; le Kanban à la racine indique l’état de réalisation.

**Premier ticket réalisé :** [T-16.01](t-16-01-reprendre-les-reperes-visuels-dinscription-et-de-connexion-nodeworld.md), accueil SSR et liens du compte commun. Le SSO réel reste à vérifier indépendamment. T-01.03 est vérifié en local et T-19.02 est raccordé à l’API d’amitiés, avec recette PostgreSQL et API simulée ; la recette réelle reste ouverte.

[T-38.01](t-38-01-distinguer-roles-des-groupes-et-habilitations-de-plateforme.md) : registre local et écran privé des admins NodeWorld raccordés et testés avec API simulée. La recette des sanctions et des recours reste ouverte.

## Par où commencer

- **Avant intégration** : recetter en staging le SSO et la réutilisation de la messagerie Messenger (conversations et blocage). Préparer la recette des limites média. Ne pas inclure le réglage IA dans le lancement chronologique.
- **Première boucle de bêta** : [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md) → [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md) → [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md) → [F-04 · Créer une publication](../fonctionnalites/f-04-creation-publication.md) → [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md) → [F-06 · Réactions, commentaires et partage](../fonctionnalites/f-06-interactions.md). Les tâches de navigation et d’accessibilité peuvent être préparées en parallèle.
- **Avant d’ouvrir** : vérifier les gardes de confiance (signalement, blocage et droits) avec la [recette transversale](../produit/recette-transversale.md).

## Décisions validées

- [T-00.01](t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md) · Faire valider A-01 : Peut-on lire une publication « Public » sans être connecté
- [T-00.02](t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md) · Faire valider A-02 : Quels comptes servent à se connecter
- [T-00.03](t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md) · Faire valider A-03 : Que doit faire un blocage
- [T-00.04](t-00-04-faire-valider-a-04-dou-viennent-les-publications-du-premier-fil.md) · Faire valider A-04 : D’où viennent les publications du premier fil
- [T-00.05](t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md) · Faire valider A-05 : Quel périmètre média pour le premier lancement
- [T-00.06](t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md) · Faire valider A-06 : Qui peut écrire à qui
- [T-00.07](t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md) · Faire valider A-07 : Comment entre-t-on dans un groupe
- [T-00.08](t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md) · Faire valider A-08 : Qui modère, avec quels pouvoirs et quel recours
- [T-00.09](t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md) · Faire valider A-09 : Quelles conséquences après fermeture de compte
- [T-00.10](t-00-10-faire-valider-a-10-quel-premier-usage-de-lia-locale.md) · Faire valider A-10 : Quel premier usage de l’IA locale
- [T-00.11](t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md) · Faire valider A-11 : Quelle audience par défaut et quels champs de profil
- [T-00.12](t-00-12-faire-valider-a-12-quels-roles-et-publics-pour-la-premiere-ouverture.md) · Faire valider A-12 : Quels rôles et publics pour la première ouverture
- [T-00.13](t-00-13-faire-confirmer-le-socle-technique-avant-le-code-applicatif.md) · Faire confirmer le socle technique avant le code applicatif

Ces 13 fiches fixent des décisions, pas l’état de l’implémentation. Le SSO se vérifie dans [T-16.03](t-16-03-couvrir-deconnexion-expiration-et-reprise-dacces.md).

## Entrée, shell et usages maquettés

| Fonctionnalité | Tâches |
| --- | --- |
| [F-01 · Accueil public](../fonctionnalites/f-01-accueil-public.md) | [T-01.01](t-01-01-integrer-la-page-publique-et-le-cta-dinscription.md) · [T-01.02](t-01-02-presenter-les-formats-de-partage-et-lacces-a-github.md) · [T-01.03](t-01-03-recetter-les-orientations-visiteur-sur-pc-et-mobile.md) |
| [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md) | [T-02.01](t-02-01-poser-le-rail-pc-et-la-barre-mobile-selon-la-maquette.md) · [T-02.02](t-02-02-integrer-les-entrees-et-leur-selection-contextuelle.md) · [T-02.03](t-02-03-recetter-les-sous-pages-et-lexception-plein-ecran.md) |
| [F-03 · Fil d’actualité](../fonctionnalites/f-03-fil-actualite.md) | [T-03.01](t-03-01-creer-les-trois-onglets-principaux-du-fil.md) · [T-03.02](t-03-02-afficher-la-liste-classique-et-la-mosaique-galerie-distinctement.md) · [T-03.03](t-03-03-relier-la-galerie-au-detail-et-shorts-a-son-lecteur.md) |
| [F-04 · Créer une publication](../fonctionnalites/f-04-creation-publication.md) | [T-04.01](t-04-01-construire-le-compositeur-texte-et-le-choix-daudience.md) · [T-04.02](t-04-02-integrer-le-panneau-medias-et-le-reordonnancement-du-carrousel.md) · [T-04.03](t-04-03-relier-publier-et-enregistrer-le-brouillon-aux-resultats-distincts.md) |
| [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md) | [T-05.01](t-05-01-construire-le-detail-desktop-et-mobile-autour-du-carrousel.md) · [T-05.02](t-05-02-synchroniser-lindex-du-carrousel-et-le-media-affiche.md) · [T-05.03](t-05-03-integrer-les-commandes-de-post-et-le-retour-contextuel.md) |
| [F-06 · Réactions, commentaires et partage](../fonctionnalites/f-06-interactions.md) | [T-06.01](t-06-01-integrer-le-selecteur-avec-apercu-et-confirmation-separes.md) · [T-06.02](t-06-02-raccorder-lenvoi-de-commentaire-et-les-actions-du-detail.md) · [T-06.03](t-06-03-recetter-annulation-de-reaction-et-commentaire-non-envoye.md) |
| [F-07 · Amis](../fonctionnalites/f-07-amis.md) | [T-07.01](t-07-01-afficher-et-traiter-les-demandes-recues.md) · [T-07.02](t-07-02-afficher-et-filtrer-la-liste-damis.md) · [T-07.03](t-07-03-ouvrir-une-conversation-depuis-le-raccourci-message.md) |
| [F-08 · Groupes](../fonctionnalites/f-08-groupes.md) | [T-08.01](t-08-01-afficher-mes-groupes-et-decouvrir-comme-vues-distinctes.md) · [T-08.02](t-08-02-integrer-la-recherche-et-la-liste-des-invitations.md) · [T-08.03](t-08-03-presenter-lentree-de-creation-sans-presumer-des-droits.md) |
| [F-09 · Messagerie](../fonctionnalites/f-09-messagerie.md) | [T-09.01](t-09-01-afficher-et-filtrer-les-conversations-et-leurs-apercus.md) · [T-09.02](t-09-02-ouvrir-le-bon-historique-dans-la-conversation-selectionnee.md) · [T-09.03](t-09-03-integrer-la-saisie-et-le-retour-denvoi.md) |
| [F-10 · Profil personnel](../fonctionnalites/f-10-profil.md) | [T-10.01](t-10-01-afficher-la-couverture-lavatar-et-les-informations-du-profil.md) · [T-10.02](t-10-02-mettre-en-place-publications-medias-et-a-propos.md) · [T-10.03](t-10-03-relier-modifier-le-profil-et-parametres-sans-melanger-leurs-roles.md) |
| [F-11 · Paramètres : Compte](../fonctionnalites/f-11-parametres-compte.md) | [T-11.01](t-11-01-afficher-les-informations-et-actions-relatives-au-compte.md) · [T-11.02](t-11-02-integrer-les-points-dentree-de-securite-autorises.md) · [T-11.03](t-11-03-relier-export-et-suppression-a-leurs-parcours-distincts.md) |
| [F-12 · Paramètres : Confidentialité](../fonctionnalites/f-12-parametres-confidentialite.md) | [T-12.01](t-12-01-presenter-les-options-de-visibilite-et-les-regles-de-contact.md) · [T-12.02](t-12-02-relier-laudience-par-defaut-au-compositeur-sans-la-modifier-a-la-publication.md) · [T-12.03](t-12-03-integrer-lacces-aux-comptes-bloques.md) |
| [F-13 · Paramètres : Notifications](../fonctionnalites/f-13-parametres-notifications.md) | [T-13.01](t-13-01-presenter-les-categories-dalertes-internes.md) · [T-13.02](t-13-02-distinguer-permission-navigateur-et-preferences-dans-nodefriends.md) · [T-13.03](t-13-03-presenter-le-recapitulatif-e-mail-uniquement-dans-le-lot-retenu.md) |
| [F-14 · Paramètres : Apparence](../fonctionnalites/f-14-parametres-apparence.md) | [T-14.01](t-14-01-integrer-les-choix-de-theme-clair-sombre-et-systeme.md) · [T-14.02](t-14-02-integrer-taille-du-texte-densite-et-reduction-des-animations.md) · [T-14.03](t-14-03-preparer-la-reinitialisation-des-preferences-validees.md) |
| [F-15 · Paramètres : Intelligence artificielle locale](../fonctionnalites/f-15-parametres-ia-locale.md) | [T-15.01](t-15-01-afficher-le-reglage-ia-locale-et-les-conditions-pres-du-bouton.md) · [T-15.02](t-15-02-reproduire-les-vues-compatible-et-indisponible-sans-badge.md) · [T-15.03](t-15-03-recetter-lusage-du-reseau-lorsque-lia-est-inaccessible.md) |

## Identité, profils et contrôle des accès

| Fonctionnalité | Tâches |
| --- | --- |
| [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md) | [T-16.01](t-16-01-reprendre-les-reperes-visuels-dinscription-et-de-connexion-nodeworld.md) · [T-16.02](t-16-02-definir-et-raccorder-le-parcours-dacces-retenu.md) · [T-16.03](t-16-03-couvrir-deconnexion-expiration-et-reprise-dacces.md) · [T-16.04](t-16-04-lancer-la-demo-locale-nodeworld-et-nodefriends.md) |
| [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md) | [T-17.01](t-17-01-definir-les-transitions-entre-etats-du-compte.md) · [T-17.02](t-17-02-relier-la-fermeture-aux-droits-dacces-et-a-ses-retours.md) · [T-17.03](t-17-03-recetter-les-cas-dechec-et-le-sort-des-contenus-concernes.md) |
| [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md) | [T-18.01](t-18-01-distinguer-vue-personnelle-et-vue-dun-autre-membre.md) · [T-18.02](t-18-02-appliquer-la-visibilite-a-chaque-information-du-profil.md) · [T-18.03](t-18-03-couvrir-les-profils-absents-renommes-supprimes-ou-non-accessibles.md) |
| [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md) | [T-19.01](t-19-01-definir-les-etats-et-actions-dune-demande-reciproque.md) · [T-19.02](t-19-02-raccorder-les-demandes-sortantes-recues-et-la-fin-damitie.md) · [T-19.03](t-19-03-recetter-conflit-doublon-et-changement-simultane.md) |
| [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md) | [T-20.01](t-20-01-definir-la-matrice-auteur-ami-autre-membre-invite-et-groupe.md) · [T-20.02](t-20-02-appliquer-le-droit-de-lecture-aux-contenus-et-apercus-sur-toutes-les-surfaces.md) · [T-20.03](t-20-03-recetter-la-restriction-daudience-et-la-perte-dun-droit-auparavant-accorde.md) |
| [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md) | [T-21.01](t-21-01-cadrer-les-effets-distincts-du-blocage-et-du-masquage.md) · [T-21.02](t-21-02-appliquer-les-effets-aux-relations-contacts-et-surfaces-visibles.md) · [T-21.03](t-21-03-recetter-le-deblocage-les-groupes-communs-et-les-liens-deja-recus.md) |

## Publication, recherche, groupes et échanges

| Fonctionnalité | Tâches |
| --- | --- |
| [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md) | [T-22.01](t-22-01-conserver-un-brouillon-prive-et-ses-champs.md) · [T-22.02](t-22-02-raccorder-la-reprise-et-la-transition-vers-une-publication-unique.md) · [T-22.03](t-22-03-couvrir-la-saisie-invalide-le-renvoi-et-lechec-sans-perte-de-texte.md) |
| [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md) | [T-23.01](t-23-01-cadrer-les-formats-admis-et-les-etats-dajout-ou-de-refus.md) · [T-23.02](t-23-02-rendre-les-medias-lisibles-avec-les-alternatives-prevues.md) · [T-23.03](t-23-03-couvrir-la-reorganisation-accessible-et-le-media-devenu-indisponible.md) |
| [F-24 · Recherche et découverte](../fonctionnalites/f-24-recherche-et-decouverte.md) | [T-24.01](t-24-01-definir-les-entites-recherchables-et-leurs-regles-de-visibilite.md) · [T-24.02](t-24-02-presenter-la-recherche-les-categories-et-les-resultats-autorises.md) · [T-24.03](t-24-03-recetter-absence-de-resultat-panne-et-perte-de-droit.md) |
| [F-25 · Enregistrés et partage](../fonctionnalites/f-25-enregistres-et-partage.md) | [T-25.01](t-25-01-raccorder-enregistrer-et-retirer-un-enregistrement.md) · [T-25.02](t-25-02-preparer-le-partage-qui-conserve-laudience-de-loriginal.md) · [T-25.03](t-25-03-recetter-un-lien-ou-favori-apres-retrait-ou-changement-daudience.md) |
| [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md) | [T-26.01](t-26-01-definir-les-etats-dadhesion-demande-invitation-et-sortie.md) · [T-26.02](t-26-02-definir-les-actions-de-membre-et-responsable-selon-la-matrice-retenue.md) · [T-26.03](t-26-03-recetter-lacces-avant-et-apres-depart-du-groupe.md) |
| [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md) | [T-27.01](t-27-01-definir-lautorisation-douvrir-et-de-contacter-un-destinataire.md) · [T-27.02](t-27-02-raccorder-lenvoi-texte-et-les-resultats-distincts-dechec-ou-succes.md) · [T-27.03](t-27-03-recetter-le-changement-de-droit-et-labsence-de-doublon-apres-relance.md) |

## Notifications, sécurité produit et données

| Fonctionnalité | Tâches |
| --- | --- |
| [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md) | [T-28.01](t-28-01-identifier-les-evenements-et-les-preferences-par-canal.md) · [T-28.02](t-28-02-presenter-le-centre-dalertes-et-les-liens-encore-autorises.md) · [T-28.03](t-28-03-recetter-lecture-desactivation-et-notification-vers-un-contenu-masque.md) |
| [F-29 · Signalements](../fonctionnalites/f-29-signalements.md) | [T-29.01](t-29-01-proposer-le-signalement-depuis-les-surfaces-retenues.md) · [T-29.02](t-29-02-collecter-un-motif-et-confirmer-la-prise-en-compte-sans-fuite.md) · [T-29.03](t-29-03-recetter-doublon-acces-retire-et-protection-de-lidentite-du-declarant.md) |
| [F-30 · Modération et recours](../fonctionnalites/f-30-moderation-et-recours.md) | [T-30.01](t-30-01-donner-aux-personnes-habilitees-un-parcours-de-revue.md) · [T-30.02](t-30-02-appliquer-une-decision-motivee-et-controler-son-effet-visible.md) · [T-30.03](t-30-03-prevoir-le-reexamen-selon-la-politique-retenue-et-verifier-les-droits.md) |
| [F-31 · Prévention des abus](../fonctionnalites/f-31-lutte-contre-les-abus.md) | [T-31.01](t-31-01-identifier-les-actions-exposees-au-spam-et-leurs-garde-fous.md) · [T-31.02](t-31-02-presenter-une-limitation-et-une-reprise-sans-reveler-des-informations-privees.md) · [T-31.03](t-31-03-recetter-repetitions-depassement-et-retour-normal.md) |
| [F-32 · Accessibilité et états transversaux](../fonctionnalites/f-32-accessibilite-et-etats-transversaux.md) | [T-32.01](t-32-01-verifier-clavier-focus-libelles-taille-et-mouvement.md) · [T-32.02](t-32-02-distinguer-etats-vides-chargement-erreur-et-perte-dacces.md) · [T-32.03](t-32-03-verifier-les-taches-essentielles-sans-geste-exclusif-ni-couleur-seule.md) |
| [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md) | [T-33.01](t-33-01-definir-le-contenu-des-donnees-restituees-et-leurs-destinataires.md) · [T-33.02](t-33-02-raccorder-demande-disponibilite-telechargement-et-echec.md) · [T-33.03](t-33-03-recetter-separation-des-comptes-et-devenir-des-demandes-apres-fermeture.md) |

## Fonctionnement avancé et règles transversales

| Fonctionnalité | Tâches |
| --- | --- |
| [F-34 · Vies des commentaires et des réactions](../fonctionnalites/f-34-commentaires-et-reactions.md) | [T-34.01](t-34-01-definir-la-vie-dune-reaction-de-lapercu-au-retrait.md) · [T-34.02](t-34-02-definir-envoi-et-retrait-dun-commentaire-et-sort-de-ses-reponses.md) · [T-34.03](t-34-03-recetter-le-refus-la-perte-dacces-et-les-reessais-dinteraction.md) |
| [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md) | [T-35.01](t-35-01-decider-les-sources-et-leligibilite-par-mode-du-fil.md) · [T-35.02](t-35-02-appliquer-les-droits-au-contenu-et-aux-apercus-des-trois-modes.md) · [T-35.03](t-35-03-couvrir-fil-vide-nouvel-element-reprise-et-perte-de-visibilite.md) |
| [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md) | [T-36.01](t-36-01-valider-les-regles-deligibilite-dun-short.md) · [T-36.02](t-36-02-integrer-le-lecteur-vertical-avec-une-sortie-explicite.md) · [T-36.03](t-36-03-recetter-changement-de-video-refus-du-format-et-retrait-dacces.md) |
| [F-37 · Première utilisation et démarrage à vide](../fonctionnalites/f-37-parcours-de-demarrage.md) | [T-37.01](t-37-01-definir-la-destination-apres-le-premier-acces.md) · [T-37.02](t-37-02-concevoir-un-demarrage-utile-sans-amis-ni-publications.md) · [T-37.03](t-37-03-verifier-le-refus-des-permissions-facultatives-sans-blocage.md) |
| [F-38 · Rôles, exploitation et suivi des actions sensibles](../fonctionnalites/f-38-roles-et-exploitation.md) | [T-38.01](t-38-01-distinguer-roles-des-groupes-et-habilitations-de-plateforme.md) · [T-38.02](t-38-02-definir-le-suivi-des-actions-de-moderation-sensibles.md) · [T-38.03](t-38-03-recetter-revocation-et-perimetre-dun-responsable.md) |
| [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md) | [T-39.01](t-39-01-definir-louverture-directe-selon-session-et-audience.md) · [T-39.02](t-39-02-preserver-le-retour-galerie-sans-creer-un-faux-contexte-dentree.md) · [T-39.03](t-39-03-verifier-liens-extraits-et-medias-apres-perte-dacces.md) |
| [F-40 · Découverte sociale et mentions](../fonctionnalites/f-40-decouverte-sociale-et-mentions.md) | [T-40.01](t-40-01-distinguer-resultat-de-recherche-suggestion-et-demande-envoyee.md) · [T-40.02](t-40-02-cadrer-mentions-et-alertes-sans-modification-des-droits.md) · [T-40.03](t-40-03-etudier-abonnements-et-sujets-comme-extensions-separees.md) |
| [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md) | [T-41.01](t-41-01-cadrer-le-premier-usage-ia-et-son-lot-sans-limposer.md) · [T-41.02](t-41-02-distinguer-modele-absent-telechargement-preparation-et-pret.md) · [T-41.03](t-41-03-recetter-refus-echec-et-absence-totale-de-bascule-cloud.md) |
| [F-42 · Édition, retrait et changements d’audience](../fonctionnalites/f-42-edition-et-retrait-publication.md) | [T-42.01](t-42-01-definir-les-champs-editables-et-la-confirmation-de-retrait.md) · [T-42.02](t-42-02-repercuter-correction-retrait-et-changement-daudience-sur-les-surfaces.md) · [T-42.03](t-42-03-recetter-lancienne-vue-lannulation-du-retrait-et-les-favoris.md) |
