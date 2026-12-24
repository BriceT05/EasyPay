# Exigences — Ritmelia

> Statut : **Validé par le Product Owner le 2026-12-23 (clôture de la phase 2, T-010)**.
> Dernière mise à jour : 2026-12-23
> Priorités : **M** = MVP obligatoire · **S** = souhaitable après MVP · **L** = plus tard (nécessite souvent un backend)

Chaque exigence a un identifiant stable (`FR-xx`, `NFR-xx`) réutilisé dans [TASKS.md](../management/TASKS.md), les messages de commit, les comptes rendus de tâche et les tests.

## 1. Modèle de données d'un abonnement

| Champ | Type | Obligatoire | Règles |
|---|---|---|---|
| `id` | UUID | oui | Généré localement (`crypto.randomUUID()`). |
| `name` | texte | oui | 1 à 80 caractères, espaces de début/fin supprimés. |
| `amountMinor` | entier | oui | Montant en **unités mineures** de la devise (centimes ; pour XOF, l'unité elle-même). Strictement > 0. **Jamais de nombre flottant.** |
| `currency` | code ISO 4217 | oui | Ex. `XOF`, `EUR`, `USD`. Le nombre de décimales vient de la norme (XOF = 0, EUR = 2). Définie **individuellement pour chaque abonnement** et choisie par l'utilisateur lors de l'ajout ou de la modification (FR-10, FR-11). **Aucune devise principale au MVP** (décision du PO du 2026-12-21) ; aucune conversion automatique (§3.3). |
| `billingCycle` | objet | oui | `{ unit: "day" \| "week" \| "month" \| "year", interval: entier ≥ 1 }`. Couvre mensuel, trimestriel (3 mois), semestriel, annuel, hebdomadaire. |
| `nextRenewalDate` | date locale `YYYY-MM-DD` | oui | Date civile sans heure ni fuseau, pour éviter les décalages. |
| `anchorDay` | entier 1–31 | oui | Jour du mois d'origine, dérivé de la première date saisie ; sert au calcul des échéances en fin de mois (§3.2). Non saisi par l'utilisateur. |
| `category` | identifiant | oui | Liste par défaut (Streaming, Musique, Logiciels, Cloud, Productivité, Jeux, Actualités, Éducation, Santé/Sport, Autre). Catégories personnalisées : **S**. |
| `status` | énuméré | oui | `active`, `paused`, `cancelled`. **État réel** de l'abonnement chez le fournisseur. Indépendant de `tracked` (D-07). `cancelled` désigne un abonnement **résilié** ; il est affiché avec le badge « Annulé » ([DESIGN_SYSTEM.md §6.7](../design/DESIGN_SYSTEM.md#67-badges-de-statut)) ; le libellé définitif relève du glossaire bilingue (D-11). Valeur par défaut à la création : `active` (D-07, décision du PO du 2026-12-21). |
| `tracked` | booléen | oui | Choix de l'utilisateur de **continuer à suivre** l'abonnement dans Ritmelia, indépendant de `status` (D-07). Si `false`, l'abonnement est exclu des totaux et rappels sans être supprimé. Valeur par défaut à la création : `true` (D-07, décision du PO du 2026-12-21). |
| `notes` | texte | non | ≤ 500 caractères. |
| `createdAt` / `updatedAt` | horodatage ISO | oui | Gestion technique. |

### 1.1 Historique et suppression des données

Règles issues de l'arbitrage C2 de l'audit T-010, approuvé par le PO le 2026-12-20 :

- **Historique** : le modèle de données prévoit, **dès le MVP**, la conservation des **changements de prix et de statut** de chaque abonnement, **tant que cet abonnement existe**. Les anciennes valeurs doivent pouvoir être retrouvées. La structure détaillée de cet historique sera définie lors de la conception (phase 3). Le **graphique d'évolution des dépenses** (FR-53) est **reporté après le MVP** : conserver l'historique n'oblige pas à développer dès le MVP les graphiques qui l'exploitent.
- **Pas de suppression logique** : aucun champ `deletedAt` n'est requis au MVP, et aucun mécanisme de suppression logique n'est prévu sans besoin fonctionnel approuvé.
- **Suppression individuelle** (FR-12) : la suppression d'un abonnement peut être annulée pendant **5 secondes** ; si l'utilisateur n'annule pas, la suppression devient **définitive** à l'expiration de ce délai. La suppression définitive d'un abonnement efface aussi **tout son historique associé** : aucune donnée historique orpheline ne subsiste.
- **Suppression totale** (FR-62) : elle garantit l'**effacement réel de toutes les données locales** de l'utilisateur conservées dans IndexedDB : abonnements, historiques, paramètres et toute autre donnée. Elle efface aussi la copie technique de la langue et du thème gardée dans `localStorage` ([ARCHITECTURE.md §10.5](../technical/ARCHITECTURE.md#105-d-05--langues-de-lapplication--approuvée)). **Aucun historique ne subsiste** après cette opération.

> Décision D-07 (approuvée le 2026-12-20) : `status` et `tracked` sont deux champs distincts et indépendants. Un abonnement résilié peut rester suivi pour conserver son historique ; un abonnement actif peut ne plus être suivi. Aucun champ `archived`. Tous les points ouverts de D-07 sont arbitrés ; les règles d'application approuvées sont détaillées dans [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée).

> **Règle d'inclusion (approuvée par le PO le 2026-12-21)** : les prochaines échéances (FR-03), le calendrier mensuel et la vue agenda (FR-30, FR-31), l'export `.ics` (FR-32) et les indicateurs et rappels in-app (FR-40) n'incluent que les abonnements à la fois **`status = active`** et **`tracked = true`**. Les abonnements en pause, annulés ou non suivis en sont exclus, mais restent conservés avec leur historique ; ils y réapparaissent dès qu'ils redeviennent actifs et suivis. Détail : [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée).

> **Abonnements non suivis et indicateurs (approuvé par le PO le 2026-12-21)** : les abonnements dont `tracked = false` sont exclus de la répartition par catégorie (FR-04) et des statistiques FR-50 à FR-52. Ils restent conservés avec leur historique et peuvent réapparaître dans ces indicateurs si leur suivi est réactivé, sous réserve des autres règles applicables. Depuis la décision du 2026-12-23 (prise par délégation du PO), les abonnements en pause ou annulés en sont exclus aussi : seuls comptent les abonnements **`status = active`** et **`tracked = true`**. Détail : [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée).

## 2. Exigences fonctionnelles

### A. Tableau de bord

| ID | Exigence | Prio |
|---|---|---|
| FR-01 | Afficher le nombre total d'abonnements, et le nombre par statut (actifs / en pause / annulés). Le total et chaque compteur par statut incluent **tous les abonnements enregistrés, suivis ou non** (`tracked` sans effet sur les compteurs ; décision du PO du 2026-12-21, [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée)). | M |
| FR-02 | Afficher la dépense mensuelle estimée et la dépense annuelle estimée (abonnements actifs et suivis uniquement). | M |
| FR-03 | Afficher les 5 prochains renouvellements (nom, date, montant, délai en jours) — abonnements actifs et suivis uniquement (règle d'inclusion, §1). | M |
| FR-04 | Afficher la répartition des dépenses mensuelles par catégorie, **séparément pour chaque devise** (aucun mélange de devises, §3.3) ; seuls les abonnements actifs et suivis y participent (§1). | M |
| FR-05 | État vide explicite avec action « Ajouter un premier abonnement ». | M |

### B. Gestion des abonnements

| ID | Exigence | Prio |
|---|---|---|
| FR-10 | Ajouter un abonnement via un formulaire validé (messages d'erreur par champ). | M |
| FR-11 | Modifier un abonnement. | M |
| FR-12 | Supprimer un abonnement, avec confirmation et possibilité d'annuler (« Annuler » pendant **5 secondes**). Si l'utilisateur n'annule pas, la suppression devient définitive à l'expiration de ce délai, historique associé compris (§1.1). | M |
| FR-13 | Consulter le détail d'un abonnement. | M |
| FR-14 | Activer / désactiver le suivi d'un abonnement. | M |
| FR-15 | Lister, rechercher par nom, filtrer par statut/catégorie, trier par montant, date ou nom. Filtrer aussi par suivi : **Suivis** (affichage par défaut, `tracked = true`), **Non suivis** (`tracked = false`) ou **Tous** ; les abonnements non suivis restent enregistrés et accessibles (décision du PO du 2026-12-21, [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée)). | M |
| FR-16 | Suggestions de services courants (nom + catégorie pré-remplis, **sans prix imposé** car les prix varient par pays). | S |
| FR-17 | Catégories personnalisées. | S |

### C. Calculs

| ID | Exigence | Prio |
|---|---|---|
| FR-20 | Normaliser chaque abonnement en coût mensuel et annuel (règles §3). | M |
| FR-21 | Calculer la prochaine échéance à partir de la date et du cycle, y compris en fin de mois (règles §3). | M |
| FR-22 | Avancer automatiquement `nextRenewalDate` quand la date est passée (au chargement de l'app). Concerne **uniquement les abonnements `status = active`**, indépendamment de `tracked` ; pour un abonnement en pause ou annulé, la date est conservée et n'avance pas (décision du PO du 2026-12-21, [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée)). | M |
| FR-23 | Gérer plusieurs devises : affichage correct de chaque devise ; totaux **toujours présentés séparément par devise** (aucune conversion implicite, §3.3). | M |
| FR-24 | Conversion **facultative** vers une devise de référence choisie par l'utilisateur, à partir de **taux saisis manuellement**, chacun associé à sa **date de mise à jour**. Les montants convertis sont présentés comme des **estimations** ; les montants d'origine restent toujours accessibles (décision D-04, [ARCHITECTURE.md §10.4](../technical/ARCHITECTURE.md#104-d-04--gestion-des-devises--approuvée)). **Exclue du MVP et reportée en P2** (T-200) ; les taux manuels devront être datés lorsque la conversion sera implémentée. Aucune conversion automatique par API n'est prévue dans le périmètre actuellement approuvé (arbitrage C1 de l'audit T-010, approuvé par le PO le 2026-12-20, §3.3). | S |

### D. Calendrier

| ID | Exigence | Prio |
|---|---|---|
| FR-30 | Vue mensuelle des renouvellements, navigable mois par mois — abonnements actifs et suivis uniquement (règle d'inclusion, §1). | M |
| FR-31 | Vue liste chronologique (« agenda ») — vue par défaut sur mobile ; abonnements actifs et suivis uniquement (règle d'inclusion, §1). | M |
| FR-32 | Export `.ics` (iCalendar) des renouvellements avec alarmes, importable dans Google Agenda / Apple Calendrier / Outlook — abonnements actifs et suivis uniquement (règle d'inclusion, §1). | M |

### E. Rappels

| ID | Exigence | Prio |
|---|---|---|
| FR-40 | Indicateur visuel in-app des renouvellements dans les N jours (N configurable : 1, 3, 7) — abonnements actifs et suivis uniquement (règle d'inclusion, §1). | M |
| FR-41 | Notification système lorsque l'app est ouverte ou installée (PWA), **sans garantie de délivrance**. | S |
| FR-42 | Rappels fiables (e-mail / push) même application fermée. | L — nécessite un backend |

Les limites sont documentées dans [ARCHITECTURE.md §8](../technical/ARCHITECTURE.md#8-limites-dune-architecture-sans-backend) et doivent être expliquées à l'utilisateur dans l'interface.

### F. Statistiques

| ID | Exigence | Prio |
|---|---|---|
| FR-50 | Graphique des dépenses par catégorie, **séparément pour chaque devise** (§3.3) ; abonnements actifs et suivis uniquement (§1). | M |
| FR-51 | Classement des abonnements les plus coûteux (coût mensuel normalisé), **établi séparément pour chaque devise** (§3.3) ; abonnements actifs et suivis uniquement (§1). | M |
| FR-52 | Comparaison mensuel / annuel, **effectuée séparément pour chaque devise** (§3.3) ; abonnements actifs et suivis uniquement (§1). | M |
| FR-53 | Évolution des dépenses dans le temps. S'appuie sur l'**historique** des changements de prix et de statut, conservé dans le modèle de données **dès le MVP** (§1.1) ; le graphique d'évolution est **reporté après le MVP**. | S |

### G. Données et paramètres

| ID | Exigence | Prio |
|---|---|---|
| FR-60 | Export complet des données (JSON versionné). | M |
| FR-61 | Import d'un export JSON, avec validation et aperçu avant remplacement/fusion. | M |
| FR-62 | Suppression de toutes les données, avec double confirmation. Effacement **réel** de toutes les données locales conservées dans IndexedDB (abonnements, historiques, paramètres et autres données), et de la copie technique de la langue et du thème ; aucun historique ne subsiste (§1.1). | M |
| FR-63 | Choix du thème : clair, sombre, système. | M |
| FR-64 | Choix de la langue dans les paramètres : **français** ou **anglais** dès le MVP. Le choix est conservé après actualisation de l'application. Les dates, nombres et montants respectent les conventions régionales : le format suit la langue choisie, avec la variante régionale déclarée par le navigateur si elle existe, sans réglage séparé au MVP. Au premier lancement, l'application prend le français ou l'anglais selon les préférences du navigateur, sinon l'anglais (décision du 2026-12-23, D-05, [ARCHITECTURE.md §10.5](../technical/ARCHITECTURE.md#105-d-05--langues-de-lapplication--approuvée)). | M |
| FR-65 | Rappel régulier de sauvegarde (aucune sauvegarde automatique hors appareil). | M |

### H. Hors périmètre

Assistant IA, connexion bancaire, comptes, synchronisation, partage familial, paiements Premium.

**Modèle économique du MVP (D-06, [ARCHITECTURE.md §10.6](../technical/ARCHITECTURE.md#106-d-06--modèle-économique-premium--approuvée))** : le MVP est entièrement gratuit. Toutes les exigences du périmètre MVP sont accessibles sans paiement ; aucun paiement, abonnement Premium, quota ni limitation artificielle n'est introduit. Les paiements et la gestion des droits Premium seront spécifiés après validation du périmètre backend.

## 3. Règles de calcul (référence pour les tests)

### 3.1 Normalisation

Facteur « nombre de facturations par an » :

| Unité | Facturations/an pour `interval = n` |
|---|---|
| day | 365 / n |
| week | 52 / n |
| month | 12 / n |
| year | 1 / n |

- Coût annuel = `amountMinor × facturations/an`.
- Coût mensuel = coût annuel / 12.
- Les calculs intermédiaires se font en entiers / rationnels et **conservent leur précision** ; aucun nombre flottant. **L'arrondi n'intervient qu'au résultat final**, lorsqu'il est ramené à l'unité mineure de la devise (nombre de décimales selon ISO 4217), avec l'**arrondi bancaire Half Even** : au plus proche, et à mi-chemin vers l'unité paire (D-08, [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée)).
- **Les cycles en jours et en semaines donnent des estimations conventionnelles, pas des montants exacts.** La convention est de 52 semaines et 365 jours par an. Le nombre réel de prélèvements sur une année civile varie : 52 ou 53 pour un cycle hebdomadaire, et l'année peut compter 366 jours. Le coût réellement payé une année donnée peut donc différer légèrement du montant affiché. L'interface présente ces montants comme « estimés » et l'explique dans une aide.
- Les cycles en mois et en années sont exacts sur l'année (12 / n et 1 / n prélèvements). Seul l'arrondi final Half Even intervient (D-08).
- **Totaux par devise** (décision du PO du 2026-12-21, [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée)) : on additionne les **valeurs exactes** des abonnements concernés, puis on arrondit **une seule fois** le total à l'unité mineure de la devise (Half Even). Les montants individuels arrondis pour l'affichage ne sont **jamais réutilisés** pour calculer le total ; une légère différence entre la somme des montants affichés et le total affiché est donc possible et acceptable (exemple : 3 × 4 333 XOF affichés, total 13 000 XOF).

**Exemple de référence (test d'acceptation obligatoire)** :

| Service | Prix | Cycle | Mensuel normalisé | Annuel normalisé |
|---|---|---|---|---|
| Netflix | 5 000 XOF | 1 mois | 5 000 | 60 000 |
| Spotify | 2 000 XOF | 1 mois | 2 000 | 24 000 |
| Canva | 30 000 XOF | 1 an | 2 500 | 30 000 |
| **Total** | | | **9 500 XOF** | **114 000 XOF** |

### 3.2 Prochaine échéance

- Ajout d'un cycle mensuel à une date de fin de mois : on **conserve le jour d'ancrage** et on le borne à la fin du mois. Ex. ancrage 31 janvier → 28/29 février → 31 mars (et non 28 mars). Cela impose de stocker le **jour d'ancrage** (`anchorDay`) en plus de la prochaine date.
- 29 février en cycle annuel → 28 février les années non bissextiles.
- Toutes les dates sont des dates civiles locales ; « aujourd'hui » = date locale de l'appareil.

### 3.3 Multi-devises

Règles issues de l'arbitrage C1 de l'audit T-010, approuvé par le PO le 2026-12-20 (cohérentes avec la décision D-04) :

- Un total n'additionne **que** des montants de même devise. Les totaux sont **toujours présentés séparément par devise** : le tableau de bord affiche un total par devise (ex. « 9 500 XOF + 12,99 EUR »).
- Les **graphiques et répartitions** ne mélangent jamais des montants de devises différentes.
- Les **pourcentages de répartition**, s'ils sont affichés, sont calculés à partir des montants exacts et arrondis séparément à l'entier ; une part non nulle inférieure à 1 % s'affiche « < 1 % », et leur somme peut différer légèrement de 100 % (décision du PO du 2026-12-23, [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée)).
- Les **classements** d'abonnements sont établis **séparément pour chaque devise**.
- Les **comparaisons mensuelles et annuelles** sont effectuées **séparément par devise**.
- La **conversion manuelle** (FR-24) est **exclue du MVP** et **reportée en P2**. Lorsqu'elle sera implémentée, les taux manuels devront être **datés**.
- **Aucune conversion automatique par API** n'est prévue dans le périmètre actuellement approuvé.
- **Devises prises en charge** (décision du PO du 2026-12-23, [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée)) : toutes les monnaies ayant cours dans la norme ISO 4217. Un code absent de la table embarquée ne peut pas être saisi, et un import qui en contient un est refusé en entier. Un abonnement déjà enregistré avec un tel code est conservé et signalé, mais exclu des totaux. Une monnaie retirée de la norme après la création de la table y reste, marquée comme retirée : elle n'est plus proposée pour un nouvel abonnement, mais les abonnements existants restent lisibles, comptés dans les totaux et importables.
- Formatage via `Intl.NumberFormat`, pour la seule présentation : symbole et séparateurs selon la locale ; nombre de décimales selon la table ISO 4217 embarquée ; aucun nouvel arrondi financier (D-08, [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée)).

## 4. Exigences non fonctionnelles

| ID | Catégorie | Exigence |
|---|---|---|
| NFR-01 | Performance | LCP < 2,5 s et INP < 200 ms sur mobile milieu de gamme en 4G simulée (mesure Lighthouse). JS initial ≤ 200 Ko gzip, hors pages chargées à la demande (budget confirmé le 2026-12-23, vérifié en CI). |
| NFR-02 | Performance | Fluide avec 500 abonnements (aucune liste ne bloque l'UI > 100 ms). |
| NFR-03 | Responsive | Utilisable de 320 px à 1920 px de large ; aucun défilement horizontal de page. |
| NFR-04 | Accessibilité | Conformité visée **WCAG 2.2 niveau AA** : contrastes, navigation clavier complète, focus visible, libellés, alternatives textuelles des graphiques, respect de `prefers-reduced-motion`. |
| NFR-05 | Thèmes | Clair et sombre avec la même structure ; respect de `prefers-color-scheme` par défaut ; pas de flash de mauvais thème au chargement. |
| NFR-06 | Hors ligne | Après le premier chargement, l'application fonctionne sans réseau (PWA). |
| NFR-07 | Sécurité | Aucun secret dans le dépôt ni dans le bundle ; Content Security Policy stricte ; aucune dépendance tierce chargée à l'exécution sans justification ; données validées à chaque frontière (formulaire, import, lecture IndexedDB). |
| NFR-08 | Vie privée | Aucune donnée d'abonnement envoyée à un serveur dans le MVP. Toute collecte d'analytics doit être documentée et validée. |
| NFR-09 | Fiabilité | Calculs couverts par des tests unitaires (dont tous les cas limites de §3) ; migrations de schéma IndexedDB testées. |
| NFR-10 | Maintenabilité | TypeScript strict, lint et format automatiques. Vérifications locales (lint, typecheck, tests, build) **obligatoires avant chaque commit**. Une CI s'exécute **après chaque push sur `main`** : elle vérifie automatiquement la qualité du code et signale tout échec, qui se corrige par un nouveau commit. |
| NFR-11 | Compatibilité | Deux dernières versions de Chrome, Edge, Firefox, Safari (macOS et iOS), Samsung Internet. |
| NFR-12 | Internationalisation | Français et anglais livrés au MVP (D-05). Traductions centralisées dans des fichiers dédiés ; **aucun texte d'interface codé en dur dans les composants** ; formats de dates et de nombres via les API `Intl` selon la langue ; architecture permettant d'ajouter d'autres langues sans modifier les composants. |

## 5. Critères d'acceptation transverses (Definition of Done)

Critères détaillés par exigence FR du MVP (T-023), validés le 2026-12-23 : [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md).

Voir [PROJECT_RULES.md §5](../../PROJECT_RULES.md#5-definition-of-done).
