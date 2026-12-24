# Parcours utilisateurs — Ritmelia

> Statut : **Validé par le Product Owner le 2026-12-23** avec la maquette (T-020)
> Dernière mise à jour : 2026-12-23
> Documents liés : [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md) · [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) · [REQUIREMENTS.md](../product/REQUIREMENTS.md) · [maquette interactive](mockups/index.html)

Ce document détaille les cinq parcours de [UI_UX_GUIDELINES.md §3](UI_UX_GUIDELINES.md#3-parcours-clés-à-détailler-en-phase-3). Il ne crée aucune exigence : les règles viennent de [REQUIREMENTS.md](../product/REQUIREMENTS.md), et les critères d'acceptation précis relèvent de T-023.

## 1. Première visite

**But** : comprendre l'utilité de l'application et enregistrer un premier abonnement. **Exigences** : FR-05, FR-10, FR-64.

| Étape | L'utilisateur | L'application |
|---|---|---|
| 1 | Ouvre Ritmelia pour la première fois | Affiche une phrase de présentation, la mention « Vos données restent sur cet appareil » et une seule action : « Ajouter un premier abonnement ». La langue suit celle du navigateur (français ou anglais, sinon anglais). |
| 2 | Active l'action | Ouvre le formulaire d'ajout (parcours 2). |
| 3 | Enregistre l'abonnement | Affiche le tableau de bord avec les premiers totaux. |

- **Abandon du formulaire** : retour à l'écran d'accueil, rien n'est enregistré.
- **Aucune fenêtre** ne s'ouvre d'elle-même au chargement.
- **Restauration** : une personne qui possède déjà une sauvegarde peut l'importer depuis les Paramètres (parcours 5).

## 2. Ajouter un abonnement

**But** : enregistrer un abonnement en moins de 30 secondes. **Exigences** : FR-10, FR-14.

| Étape | L'utilisateur | L'application |
|---|---|---|
| 1 | Active « Ajouter », présent dans l'en-tête | Ouvre le formulaire : panneau latéral sur grand écran, panneau bas sur mobile. |
| 2 | Saisit le nom, le prix et la devise, le cycle, la prochaine échéance | Montre l'équivalent mensuel ou annuel dès que le prix est valide. Aucune erreur n'apparaît pendant la première saisie. |
| 3 | Active « Ajouter l'abonnement » | Vérifie les champs, enregistre, ferme le panneau. |
| 4 | Voit le résultat | Affiche la liste, met brièvement en évidence le nouvel abonnement et annonce « Netflix ajouté ». |

- **Champs invalides** : chaque erreur s'affiche sous son champ, et le focus va au premier champ en erreur. L'erreur disparaît dès que la valeur est corrigée.
- **Devise sans décimales** : pour un prix en francs CFA avec des décimales, le message explique que cette devise n'en prend pas.
- **Échec d'enregistrement** : le panneau reste ouvert, la saisie est conservée et un message explique quoi faire.

## 3. Vérifier les prochaines échéances

**But** : savoir ce qui sera prélevé, quand et pour quel montant. **Exigences** : FR-02, FR-03, FR-30, FR-31, FR-40.

| Étape | L'utilisateur | L'application |
|---|---|---|
| 1 | Ouvre le tableau de bord | Affiche le total estimé par devise, puis les échéances des 30 prochains jours sur une ligne de temps. |
| 2 | Parcourt la ligne de temps | Indique le nom, la date, le délai et le montant de l'échéance la plus proche du pointeur. |
| 3 | Consulte « Prochains renouvellements » | Liste les cinq prochains renouvellements. Ceux qui tombent dans le délai choisi (1, 3 ou 7 jours) sont signalés par une couleur et par le texte du délai. |
| 4 | Ouvre le calendrier | Affiche l'agenda sur mobile, le mois sur grand écran. |

- **Devises** : la ligne de temps montre une seule devise à la fois, celle du total sélectionné. Aucun montant n'est converti.
- **Accessibilité** : la ligne de temps est un complément visuel. La liste et le calendrier donnent les mêmes échéances au clavier et au lecteur d'écran.
- **Aucune échéance** : un texte le dit, sans zone vide.

## 4. Mettre en pause ou marquer comme résilié

**But** : garder des totaux justes quand un abonnement change. **Exigences** : FR-11, FR-12, FR-13, FR-14.

| Étape | L'utilisateur | L'application |
|---|---|---|
| 1 | Ouvre un abonnement depuis la liste, le tableau de bord ou le calendrier | Affiche le détail : montant, cycle, statut, suivi, coûts estimés, prochaine échéance. |
| 2 | Choisit « En pause » ou « Annulé » | Enregistre le statut et met à jour les totaux et les échéances immédiatement. |
| 3 | Ferme le détail | Affiche le nouveau badge dans la liste. L'abonnement reste enregistré. |

- **Retour en arrière** : rechoisir « Actif » rétablit l'abonnement dans les totaux.
- **Ne plus suivre** : l'abonnement garde son statut mais sort des totaux et des échéances ; il reste accessible avec les filtres « Non suivis » et « Tous ».
- **Supprimer** : la confirmation nomme l'abonnement et rappelle que son historique sera effacé. La suppression peut être annulée pendant 5 secondes, puis elle est définitive.
- Ritmelia ne résilie rien auprès du fournisseur : « Annulé » note une résiliation faite ailleurs.

## 5. Sauvegarder et restaurer

**But** : ne pas perdre ses données, et les déplacer vers un autre appareil. **Exigences** : FR-60, FR-61, FR-65.

| Étape | L'utilisateur | L'application |
|---|---|---|
| 1 | Paramètres, « Exporter » | Télécharge un fichier JSON daté et le confirme. |
| 2 | Paramètres, « Importer », puis choisit un fichier | Vérifie le fichier et affiche un aperçu, par exemple « 12 abonnements trouvés ». Rien n'est encore modifié. |
| 3 | Choisit « Remplacer » ou « Fusionner » | Explique la conséquence du choix, applique, puis annonce le résultat. |

- **Fichier invalide** : « Ce fichier n'est pas une sauvegarde Ritmelia valide. Aucune donnée n'a été modifiée. »
- **Abandon à l'aperçu** : aucune donnée n'est modifiée.

## 6. Points précisés dans T-023

Règles validées par le Product Owner le 2026-12-23 ([ACCEPTANCE_CRITERIA.md §1](../product/ACCEPTANCE_CRITERIA.md#1-règles-précisées-et-validées)) :

- Règles de fusion à l'import (doublons, abonnement modifié des deux côtés) : V-1 et V-2.
- Fréquence du rappel de sauvegarde (FR-65) : V-3.

Le texte français de la première visite et de la confidentialité est validé avec la maquette ; le texte anglais relève de T-026.
