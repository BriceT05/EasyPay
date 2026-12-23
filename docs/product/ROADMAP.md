# Feuille de route — EasyPay

> Statut : **Contenu arrêté le 2026-12-23 (décisions restantes prises par délégation du Product Owner) ; revue finale du chef de projet en attente (T-010)**
> Dernière mise à jour : 2026-12-23
> Aucune date n'est fixée : le rythme dépend des validations. Chaque jalon se termine par une revue du Product Owner.

## Vue d'ensemble

| Étape | Objectif | Livrable | Condition de passage |
|---|---|---|---|
| **Phase 1 — Cadrage** | Audit, documentation de référence | Documents de ce dépôt | Validation PO + PM |
| **Phase 2 — Revue** | Arbitrer les décisions en attente | Décisions D-01…D-15 tranchées dans [ARCHITECTURE.md](../technical/ARCHITECTURE.md) | Toutes les décisions bloquantes tranchées |
| **Phase 3 — Conception** | Parcours, maquettes, critères d'acceptation | Parcours utilisateurs, maquettes clair/sombre (mobile + desktop), architecture finalisée | Maquettes validées |
| **Phase 4.0 — Socle** | Projet initialisé, outillé, sans fonctionnalité | Squelette Vite/TS, lint, tests, CI, tokens de design, thème clair/sombre (FR-63), infrastructure de traduction français/anglais (D-05, fichiers typés sans bibliothèque), déploiement de production sur Cloudflare Pages depuis `main` (D-09, sans prévisualisation) | CI verte, page vide déployée |
| **Phase 4.1 — Cœur métier** | Calculs fiables | Module `domain` (normalisation, échéances, devises) testé à 100 % des règles | Tous les cas de REQUIREMENTS §3 passent |
| **Phase 4.2 — Gestion** | CRUD abonnements + stockage | FR-10 à FR-15, persistance IndexedDB (dont l'historique des prix et statuts, REQUIREMENTS §1.1), export/import (FR-60/61), suppression totale (FR-62), rappel de sauvegarde (FR-65) | Recette PO |
| **Phase 4.3 — Tableau de bord** | Vue d'ensemble | FR-01 à FR-05 | Recette PO |
| **Phase 4.4 — Calendrier & rappels** | Anticiper les échéances | FR-30 à FR-32, FR-40 | Recette PO |
| **Phase 4.5 — Statistiques** | Comprendre ses dépenses | FR-50 à FR-52, séparément par devise (REQUIREMENTS §3.3) | Recette PO |
| **Phase 4.6 — PWA & finitions** | Installable, hors ligne, audit qualité | NFR-01 à NFR-12 vérifiées, audit accessibilité | **MVP public (bêta)** |
| **Phase 5 — Apprentissage** | Retours utilisateurs | Retours par les tickets GitHub (T-025) et les entretiens, mise à jour de l'analyse concurrentielle (T-013), priorisation | Décision sur le backend |
| **Phase 6 — Backend (optionnel)** | Comptes, synchronisation, rappels fiables, Premium | Selon décision | — |
| **Plus tard** | Assistant IA, i18n étendue, partage familial | — | — |

**Transversal — FR-64 et NFR-12 (français et anglais, D-05)** : chaque phase 4.x livre ses textes d'interface dans les deux langues. L'infrastructure de traduction est mise en place dès la phase 4.0, avant le développement des fonctionnalités (décision du PO du 2026-12-21, [ARCHITECTURE.md §10.5](../technical/ARCHITECTURE.md#105-d-05--langues-de-lapplication--approuvée)) ; elle repose sur des fichiers de messages typés, sans bibliothèque (décision du 2026-12-23). La mise en œuvre fonctionnelle du choix de la langue (FR-64) relève de T-201.

## Principes

1. **Le cœur métier avant l'interface** : les calculs sont la promesse principale du produit ; ils sont développés et testés en premier, indépendamment de React.
2. **Une tâche = une modification ciblée, vérifiée, enregistrée dans un commit sur `main` et soumise à une revue indépendante du chef de projet.** Les vérifications locales passent avant le commit ; une correction demandée en revue fait l'objet d'un nouveau commit (voir [PROJECT_RULES.md §2](../../PROJECT_RULES.md#2-processus-de-travail)).
3. **Pas de Premium sans backend** (voir [ARCHITECTURE.md §8](../technical/ARCHITECTURE.md#8-limites-dune-architecture-sans-backend)).
4. **Le modèle de données anticipe la synchronisation** (UUID, `updatedAt`) pour ne pas bloquer une future phase 6, et conserve dès le MVP l'historique des changements de prix et de statut. Aucune suppression logique au MVP ([REQUIREMENTS.md §1.1](REQUIREMENTS.md#11-historique-et-suppression-des-données), arbitrage C2).
5. **Aucune conversion de devises au MVP** : tout est présenté séparément par devise ; la conversion manuelle est reportée en P2 ([REQUIREMENTS.md §3.3](REQUIREMENTS.md#33-multi-devises), arbitrage C1).
