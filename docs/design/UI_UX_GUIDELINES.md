# Règles UI/UX — EasyPay

> Statut : **Validé par le Product Owner le 2026-12-23 (clôture de la phase 2, T-010)** ; détails visuels validés avec les maquettes (phase 3)
> Dernière mise à jour : 2026-12-23
> Documents liés : [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) · [REQUIREMENTS.md](../product/REQUIREMENTS.md)

## 1. Principes d'expérience

1. **Répondre en 5 secondes à « combien je dépense ? »** : le montant mensuel est l'élément le plus visible du tableau de bord.
2. **Ajouter un abonnement en moins de 30 secondes** : 4 champs obligatoires visibles (nom, prix + devise, cycle, prochaine date), le reste replié ou pré-rempli.
3. **Honnêteté** : les montants sont « estimés » ; les limites (rappels, stockage local) sont dites clairement, au bon moment, sans alarmer.
4. **Réversibilité** : toute action destructive est confirmée ou annulable.
5. **Mobile d'abord**, desktop enrichi (plus de colonnes, pas plus de fonctionnalités).

## 2. Architecture de l'information

| Section | Contenu | Mobile et tablette (< 1024 px) | Desktop (≥ 1024 px) |
|---|---|---|---|
| Tableau de bord | Totaux, prochaines échéances, répartition | Onglet 1 | Barre latérale |
| Abonnements | Liste, recherche, filtres, détail | Onglet 2 | Barre latérale |
| Calendrier | Vue mois / agenda, export .ics | Onglet 3 | Barre latérale |
| Statistiques | Graphiques | Onglet 4 | Barre latérale |
| Paramètres | Thème, langue (FR-64, D-05), rappels, export/import, suppression, à propos | Icône en en-tête | Bas de barre latérale |

> **Aucune devise principale au MVP** (décision du Product Owner du 2026-12-21) : chaque abonnement possède sa propre devise, choisie lors de l'ajout ou de la modification ([REQUIREMENTS.md §1](../product/REQUIREMENTS.md#1-modèle-de-données-dun-abonnement), champ `currency`). Aucun montant n'est converti automatiquement ; les totaux, graphiques, répartitions, classements et comparaisons restent séparés par devise, et la conversion manuelle est reportée en P2 (arbitrage C1, [REQUIREMENTS.md §3.3](../product/REQUIREMENTS.md#33-multi-devises)).

Action « Ajouter » accessible depuis toutes les sections (bouton dans l'en-tête ; pas de bouton flottant géant).

## 3. Parcours clés (à détailler en phase 3)

Parcours détaillés (T-020), validés le 2026-12-23 : [USER_FLOWS.md](USER_FLOWS.md).

1. **Première visite** : écran d'accueil court (1 phrase de valeur + mention « vos données restent sur cet appareil ») → ajout du premier abonnement → tableau de bord.
2. **Ajouter un abonnement** : formulaire → validation → toast « Netflix ajouté » → retour à la liste avec l'élément mis en évidence brièvement.
3. **Vérifier les échéances de la semaine** : tableau de bord → section « Prochains renouvellements ».
4. **Mettre en pause / marquer comme résilié** (statut `cancelled`, badge « Annulé ») : détail → changer le statut → les totaux se mettent à jour immédiatement.
5. **Sauvegarder / restaurer** : Paramètres → Exporter (fichier JSON daté) / Importer (aperçu : « 12 abonnements trouvés » → Remplacer ou Fusionner).

## 4. Formulaires

- Ordre logique : nom → prix + devise → cycle → prochaine date → catégorie → statut → notes.
- Devise : choisie par l'utilisateur pour chaque abonnement, lors de l'ajout ou de la modification ; aucune devise principale au MVP (voir §2).
- Cycle : choix rapides (Mensuel, Annuel, Hebdomadaire, Trimestriel) + « Personnalisé » (tous les N jours/semaines/mois/ans).
- **Règle de validation** (approuvée par le Product Owner le 2026-12-21 ; même règle dans [DESIGN_SYSTEM.md §6.2](DESIGN_SYSTEM.md#62-champs-de-formulaire), qui précise la présentation des erreurs) :

   1. La validation intervient à la soumission du formulaire.
   2. Les erreurs sont affichées directement sous les champs concernés.
   3. Après une soumission invalide, le focus est automatiquement placé sur le premier champ en erreur.
   4. Les erreurs sont actualisées ou supprimées lorsque l'utilisateur corrige les champs concernés.
   5. Le bouton de soumission reste actif.
   6. Aucune validation systématique à la perte de focus (`blur`) n'est imposée.

## 5. Formats

- Montants : `Intl.NumberFormat` selon la locale et la devise (`5 000 F CFA`, `12,99 €`). Le code de devise est montré quand plusieurs devises coexistent.
- Dates : format long lisible (« 3 janv. 2027 ») + délai relatif quand pertinent (« dans 3 jours »).
- Jamais de date ambiguë du type `03/01/27`.

## 6. Rédaction (microcopie)

- Ton : professionnel et formel, **vouvoiement systématique** en français, formulations claires, directes et courtoises, sans jargon ni familiarité ; même registre en anglais (D-11, approuvée le 2026-12-20 — principes et exemples : [ARCHITECTURE.md §10.11](../technical/ARCHITECTURE.md#1011-d-11--ton-rédactionnel--approuvée)).
- Verbes d'action sur les boutons (« Ajouter l'abonnement », pas « Valider »).
- Pas de texte de remplissage, pas de lorem ipsum dans les maquettes livrées.
- Terminologie fixe : *abonnement*, *renouvellement*, *prochaine échéance*, *cycle de facturation*, *coût mensuel estimé*.

### Textes de confidentialité (T-026)

Contenu fixé par [ARCHITECTURE.md §10.14](../technical/ARCHITECTURE.md#1014-d-14--analytics--approuvée). Le français est validé avec la maquette ; l'anglais, proposé le 2026-12-23, est **à valider par le Product Owner**. Les deux versions sont relues avant le lancement public.

| Emplacement | Français | Anglais |
|---|---|---|
| Première visite | Vos données restent sur cet appareil. Aucun compte n'est nécessaire. | Your data stays on this device. No account is needed. |
| Paramètres, « Sauvegarde » | Vos abonnements sont enregistrés uniquement sur cet appareil. Si vous videz les données du navigateur, ils sont effacés : exportez régulièrement une sauvegarde. | Your subscriptions are stored on this device only. Clearing your browser data erases them, so please export a backup regularly. |
| Paramètres, « Confidentialité » | Aucun compte, aucune mesure d'audience, aucun suivi. Vos abonnements ne sont pas envoyés à un serveur. Notre hébergeur, Cloudflare, traite les données techniques nécessaires à l'envoi des pages, comme votre adresse IP. | No account, no analytics, no tracking. Your subscriptions are not sent to a server. Our hosting provider, Cloudflare, processes the technical data needed to deliver the pages, such as your IP address. |
| Paramètres, « Votre avis » | Les messages sont publics, sur GitHub, et demandent un compte GitHub. N'y indiquez aucune information personnelle ou financière. | Messages are public, posted on GitHub, and require a GitHub account. Please do not include any personal or financial information. |

Titres anglais des sections : *Backup*, *Privacy*, *Your feedback*.

## 7. Accessibilité — check-list par écran

- [ ] Navigation complète au clavier, ordre de tabulation logique, focus toujours visible.
- [ ] Un seul `h1` par page, hiérarchie de titres respectée, landmarks (`header`, `nav`, `main`).
- [ ] Libellés associés à tous les champs ; erreurs annoncées.
- [ ] Contrastes conformes aux tokens (aucune couleur hors tokens).
- [ ] Cibles tactiles ≥ 44 px sur mobile.
- [ ] Graphiques doublés d'une alternative textuelle.
- [ ] Zoom 200 % sans perte de contenu ; texte redimensionnable.
- [ ] `prefers-reduced-motion` et `prefers-color-scheme` respectés.
- [ ] Test lecteur d'écran (NVDA ou VoiceOver) sur les parcours clés.
- [ ] Audit automatique axe sans erreur (ne remplace pas le test manuel).

## 8. Responsive — vérifications

Largeurs de test : 320, 375, 768, 1024, 1440 px. Orientation paysage mobile. Aucun défilement horizontal de page ; les tableaux larges deviennent des listes sur mobile.

## 9. Anti-patterns interdits

Dégradés décoratifs, glassmorphism, animations d'entrée en cascade, compteurs de montants qui partent de zéro au chargement (les chiffres peuvent défiler quand l'utilisateur change la valeur, [DESIGN_SYSTEM.md §5](DESIGN_SYSTEM.md#5-mouvement)), grilles de cartes identiques sans raison, boutons surdimensionnés, icônes de styles mélangés, emojis comme icônes d'interface, modales en chaîne, popups au premier chargement, textes « marketing » à l'intérieur de l'application.
