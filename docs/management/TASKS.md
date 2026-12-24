# Tâches — EasyPay

> Dernière mise à jour : 2026-12-23
> Priorités : **P0** bloquant · **P1** nécessaire au MVP · **P2** après MVP
> Statuts : ⬜ à faire · 🟦 en cours · ✅ terminé · ⏸ en attente de décision

## Phase 1 — Cadrage

| ID | Tâche | Prio | Statut |
|---|---|---|---|
| T-001 | Auditer le dépôt GitHub | P0 | ✅ |
| T-002 | Rédiger les 11 documents de référence (+ `.gitignore`) | P0 | ✅ |
| T-003 | Présenter le cadrage pour revue — [PR #1](https://github.com/BriceT05/EasyPay/pull/1) validée et fusionnée le 2026-12-17 (commit `2f062d9`) | P0 | ✅ |

## Phase 2 — Revue et décisions

| ID | Tâche | Prio | Responsable | Statut |
|---|---|---|---|---|
| T-010 | Relire et valider les documents — audit documentaire réalisé ; arbitrages C1 (devises) et C2 (historique et suppression) approuvés par le PO et documentés le 2026-12-20 ; compléments approuvés et documentés le 2026-12-20 (formulation de D-06 corrigée, historique supprimé avec l'abonnement, délai d'annulation de 5 secondes pour FR-12) ; lot 1 de corrections documentaires appliqué le 2026-12-21 ; règle de validation des formulaires approuvée par le PO et documentée le 2026-12-21 (constat I5) ; absence de devise principale au MVP approuvée par le PO et documentée le 2026-12-21 (constat I4) ; modalités de D-09 (intégration Git native, sans prévisualisation) approuvées et documentées le 2026-12-21 ; calendrier de l'infrastructure i18n (phase 4.0) arbitré par le PO et documenté le 2026-12-21 ; règle d'inclusion D-07 (actifs et suivis uniquement dans FR-03, FR-30 à FR-32 et FR-40) approuvée et documentée le 2026-12-21 ; exclusion des abonnements non suivis de FR-04 et FR-50 à FR-52 (point 2 de D-07) approuvée et documentée le 2026-12-21 ; compteurs FR-01 incluant tous les abonnements, suivis ou non (point 3 de D-07), approuvés et documentés le 2026-12-21 ; avancement automatique de la date FR-22 limité aux abonnements actifs, indépendamment du suivi (point 4 de D-07), approuvé et documenté le 2026-12-21 ; filtre par suivi dans la liste, suivis affichés par défaut (point 5 de D-07), approuvé et documenté le 2026-12-21 ; valeurs par défaut à la création `status = active` et `tracked = true` (point 7 de D-07) approuvées et documentées le 2026-12-21 ; calcul des totaux par devise, somme exacte puis arrondi Half Even unique (point 1 de D-08), approuvé et documenté le 2026-12-21 ; valeurs intermédiaires en fractions exactes `BigInt` (point 2 de D-08) approuvées et documentées le 2026-12-21 ; table ISO 4217 embarquée comme source du nombre de décimales (point 3 de D-08) approuvée et documentée le 2026-12-21 ; formatage à partir d'un entier en unités mineures déjà arrondi par le domaine (point 4 de D-08) approuvé et documenté le 2026-12-21 ; REQUIREMENTS §3.3 harmonisé avec les points 3 et 4 de D-08 le 2026-12-23 ; représentation exacte des taux de change manuels (point 5 de D-08) approuvée et documentée le 2026-12-23, précision maximale reportée à T-200 ; règles des valeurs non monétaires, pourcentages et graphiques (point 6 de D-08), approuvées et documentées le 2026-12-23 ; contenu de la table ISO 4217 embarquée (point 7 de D-08) approuvé et documenté le 2026-12-23 ; mise à jour de cette table (point 8 de D-08) approuvée et documentée le 2026-12-23 ; abonnements en pause ou annulés exclus de FR-04 et FR-50 à FR-52, D-07 entièrement arbitrée (décision par délégation du PO, 2026-12-23) ; points 1 à 6 de D-05 arbitrés (décision par délégation du PO, 2026-12-23) ; choix techniques de T-024, points d'implémentation de D-10 et D-15 et budget NFR-01 arbitrés (décision par délégation du PO, 2026-12-23) ; points restants de D-06 et D-11 à D-14 et points mineurs de l'audit arbitrés (décision par délégation du PO, 2026-12-23) ; **clôture demandée par le PO le 2026-12-23**, sans retour de revue finale du chef de projet reçu à cette date ; ses remarques éventuelles feront l'objet de nouveaux commits | P0 | PO + PM | ✅ |
| T-011 | Trancher D-01 à D-15 ([ARCHITECTURE.md §10](../technical/ARCHITECTURE.md#10-registre-des-décisions-techniques)) — D-01 approuvée le 2026-12-17 (commit `b60788a`) ; D-02 approuvée le 2026-12-20 (IndexedDB avec Dexie) ; D-03 approuvée le 2026-12-20 (React natif + Zustand) ; D-04 approuvée le 2026-12-20 (totaux par devise, conversion manuelle facultative) ; documentation mise en cohérence avec D-01 à D-04 le 2026-12-20 ; D-05 approuvée le 2026-12-20 (français et anglais dès le MVP) ; D-06 approuvée le 2026-12-20 (MVP gratuit, Premium préparé pour le backend) ; D-07 approuvée le 2026-12-20 (`status` et `tracked` distincts) ; D-08 approuvée le 2026-12-20 (calculs exacts, arrondi Half Even au résultat final) ; D-09 approuvée le 2026-12-20 (Cloudflare Pages) ; D-10 approuvée le 2026-12-20 (Inter auto-hébergée) ; D-11 approuvée le 2026-12-20 (ton professionnel, vouvoiement) ; D-12 approuvée le 2026-12-20 (« EasyPay » nom de travail provisoire, nouvelle identité à rechercher) ; D-13 approuvée le 2026-12-20 (aucune licence pour le moment) ; D-14 approuvée le 2026-12-20 (aucun outil d'analytics au MVP) ; D-15 approuvée le 2026-12-20 (pnpm) ; **toutes les décisions D-01 à D-15 sont tranchées** | P0 | PO | ✅ |
| T-012 | Rechercher une nouvelle identité (« EasyPay » abandonné comme nom définitif, D-12) puis vérifier marques et domaines du nom choisi par le PO ; domaine personnalisé de Cloudflare Pages décidé à ce moment (D-09, §10.9 point 3) ; logo fourni par le PO le 2026-12-23, à confirmer avec le nom choisi (initiale « e ») et à inclure dans les vérifications | P0 avant lancement public | PO | ⬜ |
| T-013 | Analyse concurrentielle courte (5 produits) — à faire en phase 3, avant la validation des maquettes ; ne bloque pas la clôture de la phase 2 (2026-12-23). Rédigée le 2026-12-23, après la validation des maquettes ([COMPETITIVE_ANALYSIS.md](../product/COMPETITIVE_ANALYSIS.md)), **validée par le PO** le même jour | P1 | PM / Dev | ✅ |
| T-014 | Valider les personas par 3–5 entretiens utilisateurs — à faire en phase 3, avant la validation des maquettes ; ne bloque pas la clôture de la phase 2 (2026-12-23). **Reportés par le PO le 2026-12-23** : à mener pendant la phase 4, idéalement avant la phase 4.2 | P1 | PO | ⬜ |
| T-015 | Choisir la licence du dépôt — D-13 : tranchée le 2026-12-20, **aucune licence pour le moment** (tous droits réservés) ; une licence pourra être envisagée plus tard sur décision du PO | P2 | PO | ✅ |
| T-016 | Protéger `main` sans gêner le commit direct — choix arrêté le 2026-12-23 par délégation du PO : bloquer le `push --force` et la suppression de `main`, **sans exiger de Pull Request ni de revue avant fusion**. **Reste à faire par le PO** : activer ces deux réglages dans GitHub ; aucun paramètre n'est activé à ce stade. | P1 | PO | ⬜ |

## Phase 3 — Conception

| ID | Tâche | Prio | Statut |
|---|---|---|---|
| T-020 | Détailler les parcours utilisateurs (5 parcours de UI_UX §3) — rédigés le 2026-12-23 ([USER_FLOWS.md](../design/USER_FLOWS.md)), **validés par le PO** le même jour | P0 | ✅ |
| T-021 | Maquettes mobile + desktop, clair + sombre : tableau de bord, liste, formulaire, calendrier, stats, paramètres — première [maquette interactive](../design/mockups/index.html) le 2026-12-23, **direction visuelle validée par le PO** le même jour ; écrans complétés le même jour (première visite, import, suppression des données, export `.ics`, langue, cycle personnalisé, statut et notes, filtre par catégorie) et **validés par le PO** | P0 | ✅ |
| T-022 | Valider palette graphique et variantes « soft » (contrastes) — valeurs proposées et contrôlées le 2026-12-23 ([DESIGN_SYSTEM.md §1](../design/DESIGN_SYSTEM.md#1-couleurs)), **validées par le PO** le même jour | P1 | ✅ |
| T-023 | Critères d'acceptation détaillés par exigence FR-xx du MVP — rédigés le 2026-12-23 ([ACCEPTANCE_CRITERIA.md](../product/ACCEPTANCE_CRITERIA.md)), avec sept règles précisées (V-1 à V-7), **validés par le PO** le même jour | P0 | ✅ |
| T-024 | Finaliser les choix techniques nécessaires au socle — décidés le 2026-12-23 par délégation du PO ([ARCHITECTURE.md §3](../technical/ARCHITECTURE.md#3-analyse-des-technologies-proposées), §10.5, §10.10 et §10.15) ; les décisions D-01 à D-15 sont inchangées | P0 | ✅ |
| T-025 | Canal de retours utilisateurs — décidé le 2026-12-23 par délégation du PO : tickets du dépôt GitHub, sans formulaire tiers ni e-mail publié ([ARCHITECTURE.md §10.14](../technical/ARCHITECTURE.md#1014-d-14--analytics--approuvée)) | P1 | ✅ |
| T-026 | Mention de confidentialité — contenu et emplacement décidés le 2026-12-23 par délégation du PO ([ARCHITECTURE.md §10.14](../technical/ARCHITECTURE.md#1014-d-14--analytics--approuvée)) ; texte français validé avec la maquette (T-021) ; texte anglais proposé le 2026-12-23 ([UI_UX_GUIDELINES.md §6](../design/UI_UX_GUIDELINES.md#6-rédaction-microcopie)), **validé par le PO** le même jour ; relecture des deux versions avant le lancement public | P1 | ✅ |

## Phase 4 — Développement (après validation)

| ID | Tâche | Exigences | Prio | Statut |
|---|---|---|---|---|
| T-100 | Socle : Vite + TS strict (D-01), lint, format, tests unitaires et de bout en bout, CI — avec pnpm (D-15) ; CI GitHub Actions (modalités de D-09, §10.9 point 1) ; infrastructure de traduction français/anglais (D-05, modalité approuvée le 2026-12-21 ; fichiers de messages typés, sans bibliothèque) ; autres outils retenus dans T-024 (Vitest, Testing Library, Playwright, Biome) ; Node.js 26 et pnpm 12, versions exactes fixées : 26.15.1 et 12.30.1 (2026-12-23) | NFR-10 | P0 | ✅ |
| T-101 | Tokens CSS clair/sombre + bascule de thème sans flash — terminé le 2026-12-23 ; choix relié à IndexedDB (T-120) ; écran Paramètres avec T-123 | NFR-05, FR-63 | P0 | ✅ |
| T-102 | Déploiement sur Cloudflare Pages depuis `main` (D-09) : intégration Git native, `main` en production, sans prévisualisation ; en-têtes de sécurité (CSP), routage SPA, cache PWA et limites de l'offre gratuite à préciser lors de la configuration réelle | NFR-07 | P0 | ⏸ |
| T-103 | Intégration de la police Inter auto-hébergée (D-10), fichiers accompagnés de la licence SIL OFL 1.1 — terminé le 2026-12-23 | — | P1 | ✅ |
| T-110 | Domaine `money` : unités mineures, ISO 4217, formatage — terminé le 2026-12-23 | FR-23 | P0 | ✅ |
| T-111 | Domaine `billing` : normalisation mensuelle/annuelle (+ cas de référence 9 500 / 114 000 XOF) — terminé le 2026-12-23 | FR-20 | P0 | ✅ |
| T-112 | Domaine `billing` : prochaine échéance, jour d'ancrage, avancement auto — terminé le 2026-12-23 | FR-21, FR-22 | P0 | ✅ |
| T-113 | Schémas de validation du modèle avec Zod (T-024) — terminé le 2026-12-23 | — | P0 | ✅ |
| T-120 | Persistance Dexie + repository + migrations, avec historique des changements de prix et de statut (sans suppression logique) — terminé le 2026-12-23 | NFR-09, FR-53 (historique) | P1 | ✅ |
| T-121 | CRUD abonnements (formulaire, liste, détail, suppression annulable pendant 5 secondes puis définitive, historique associé compris) — terminé le 2026-12-23 ; ouverture depuis le tableau de bord et le calendrier avec leurs tâches | FR-10…15 | P1 | ✅ |
| T-122 | Export / import JSON, suppression totale avec effacement réel de toutes les données locales (historiques compris), rappel de sauvegarde — terminé le 2026-12-23 ; accès provisoire en bas de page jusqu'à T-123, rappel à placer sur le tableau de bord avec T-130 | FR-60…62, FR-65 | P1 | ✅ |
| T-123 | Écran Paramètres : accès au thème (T-101), à la langue (T-201), au délai des rappels, à l'export/import et à la suppression totale (T-122) — terminé le 2026-12-23, avec la navigation entre sections (React Router) ; le délai prendra effet avec T-130 et T-142 | FR-40, FR-63, FR-64 | P1 | ✅ |
| T-130 | Tableau de bord (totaux et répartition séparés par devise) — terminé le 2026-12-23 ; c'est l'accueil de l'application, avec l'écran de première visite et le rappel de sauvegarde | FR-01…05 | P1 | ✅ |
| T-140 | Calendrier (mois + agenda) — terminé le 2026-12-23 ; le bouton d'export vers un agenda viendra avec T-141 | FR-30, FR-31 | P1 | ✅ |
| T-141 | Export .ics — développé le 2026-12-24 ; reste l'essai d'import dans Google Agenda, Calendrier d'Apple et Outlook (FR-32.4) | FR-32 | P1 | 🟦 |
| T-142 | Rappels in-app | FR-40 | P1 | ⏸ |
| T-150 | Statistiques (graphiques, classements et comparaisons séparés par devise) | FR-50…52 | P1 | ⏸ |
| T-160 | PWA (installable, hors ligne, `storage.persist`) | NFR-06 | P1 | ⏸ |
| T-170 | Audit final : Lighthouse, axe, lecteur d'écran, responsive | NFR-01…04 | P1 | ⏸ |
| T-171 | Vérification de la compatibilité des navigateurs | NFR-11 | P1 | ⏸ |
| T-200 | Conversion manuelle de devises, avec taux saisis et datés — exclue du MVP, reportée en P2 (arbitrage C1) ; aucune conversion automatique par API. À définir dans cette tâche (point 5 de D-08) : précision maximale d'un taux saisi, sens de saisie, structure des données de taux | FR-24 | P2 | ⬜ |
| T-201 | Français et anglais dès le MVP : choix de la langue conservé, traductions centralisées, formats régionaux (D-05) — terminé le 2026-12-23 avec T-123 | FR-64, NFR-12 | P1 | ✅ |
| T-202 | Graphique d'évolution (après le MVP ; l'historique est conservé dès le MVP, T-120) | FR-53 | P2 | ⏸ |
| T-203 | Notifications système | FR-41 | P2 | ⏸ |
| T-204 | Vérification annuelle de la table ISO 4217 embarquée (point 8 de D-08) ; première vérification un an après la création de la table (T-110) | FR-23 | P2 | ⏸ |
