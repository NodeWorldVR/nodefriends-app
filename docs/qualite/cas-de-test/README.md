# Cas de test

[Dossier qualité](../README.md) · [Stratégies](../strategies/README.md)

**202 cas de base et 9 approfondissements**, non exécutés. Les cas de base reprennent les critères existants sans inventer de contrat. La recette peut être manuelle ou automatisée suivant le niveau adapté.

| Dossier | Domaine | Cas de base | Compléments |
| --- | --- | --- | --- |
| [CT-01](ct-01-accueil-public.md) | Accueil public | 2 | — |
| [CT-02](ct-02-navigation.md) | Navigation connectée | 2 | — |
| [CT-03](ct-03-fil-actualite.md) | Fil d’actualité | 2 | — |
| [CT-04](ct-04-creation-publication.md) | Créer une publication | 4 | — |
| [CT-05](ct-05-detail-publication.md) | Détail d’une publication | 2 | — |
| [CT-06](ct-06-interactions.md) | Réactions, commentaires et partage | 2 | — |
| [CT-07](ct-07-amis.md) | Amis | 2 | — |
| [CT-08](ct-08-groupes.md) | Groupes | 2 | — |
| [CT-09](ct-09-messagerie.md) | Messagerie | 3 | — |
| [CT-10](ct-10-profil.md) | Profil personnel | 2 | — |
| [CT-11](ct-11-parametres-compte.md) | Paramètres : Compte | 2 | — |
| [CT-12](ct-12-parametres-confidentialite.md) | Paramètres : Confidentialité | 2 | — |
| [CT-13](ct-13-parametres-notifications.md) | Paramètres : Notifications | 2 | — |
| [CT-14](ct-14-parametres-apparence.md) | Paramètres : Apparence | 2 | — |
| [CT-15](ct-15-parametres-ia-locale.md) | Paramètres : Intelligence artificielle locale | 3 | — |
| [CT-16](ct-16-inscription-et-acces.md) | Inscription et accès | 7 | CT-16-A1 |
| [CT-17](ct-17-cycle-de-vie-compte.md) | Cycle de vie du compte | 7 | — |
| [CT-18](ct-18-profils-publics.md) | Profils publics et profils d’autres membres | 6 | — |
| [CT-19](ct-19-relations-et-invitations.md) | Relations et invitations entre membres | 7 | — |
| [CT-20](ct-20-droits-et-audiences.md) | Droits et audiences des contenus | 8 | CT-20-A1 |
| [CT-21](ct-21-blocage-et-masquage.md) | Blocage et masquage | 8 | — |
| [CT-22](ct-22-brouillons-et-cycle-publication.md) | Brouillons et cycle de publication | 5 | CT-22-M1 |
| [CT-23](ct-23-medias-et-accessibilite.md) | Médias et accessibilité | 7 | CT-23-M1 |
| [CT-24](ct-24-recherche-et-decouverte.md) | Recherche et découverte | 5 | — |
| [CT-25](ct-25-enregistres-et-partage.md) | Enregistrés et partage | 5 | — |
| [CT-26](ct-26-groupes-adhesion-et-roles.md) | Groupes, adhésion et rôles | 8 | — |
| [CT-27](ct-27-messagerie-droits-et-envoi.md) | Messagerie, droits et envoi | 8 | CT-27-B1 |
| [CT-28](ct-28-notifications-centre-et-preferences.md) | Centre et préférences de notifications | 5 | — |
| [CT-29](ct-29-signalements.md) | Signalements | 5 | — |
| [CT-30](ct-30-moderation-et-recours.md) | Modération et recours | 8 | CT-30-H1 |
| [CT-31](ct-31-lutte-contre-les-abus.md) | Prévention des abus | 5 | — |
| [CT-32](ct-32-accessibilite-et-etats-transversaux.md) | Accessibilité et états transversaux | 6 | — |
| [CT-33](ct-33-donnees-et-portabilite.md) | Données personnelles et portabilité | 8 | CT-33-D1 |
| [CT-34](ct-34-commentaires-et-reactions.md) | Vies des commentaires et des réactions | 5 | — |
| [CT-35](ct-35-composition-du-fil.md) | Composition du fil et cohérence des vues | 7 | — |
| [CT-36](ct-36-shorts-lecture-et-publication.md) | Shorts : lecture, éligibilité et retour | 6 | — |
| [CT-37](ct-37-parcours-de-demarrage.md) | Première utilisation et démarrage à vide | 6 | — |
| [CT-38](ct-38-roles-et-exploitation.md) | Rôles, exploitation et suivi des actions sensibles | 4 | — |
| [CT-39](ct-39-liens-et-perte-acces.md) | Liens directs, états d’accès et navigation | 6 | CT-39-M1 |
| [CT-40](ct-40-decouverte-sociale-et-mentions.md) | Découverte sociale et mentions | 4 | — |
| [CT-41](ct-41-ia-locale-cycle-et-garde-fous.md) | IA locale : disponibilité, choix et indisponibilité | 7 | CT-41-I1 |
| [CT-42](ct-42-edition-et-retrait-publication.md) | Édition, retrait et changements d’audience | 5 | — |

## Modèle pour un nouveau cas

- **ID stable et titre**
- **Référence EF ou CA, ADR ou ticket :** ne pas créer un nouvel identifiant source si la règle existe.
- **Portée et statut produit** · **Préconditions et données**
- **Actions et résultats attendus** · **Résultat réel** (enregistrer seulement après exécution).
