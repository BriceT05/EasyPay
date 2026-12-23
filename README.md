# EasyPay

> **Statut : phase 2 (revue et décisions) terminée le 2026-12-23.** Les décisions techniques D-01 à D-15 sont approuvées. La phase 3 (conception) est en cours : parcours, maquette et critères d'acceptation validés. Aucune ligne de code applicatif n'a encore été écrite : ce dépôt contient la documentation de référence.

EasyPay (**nom de travail provisoire** : il ne sera pas retenu comme nom public définitif, voir la décision D-12 dans [ARCHITECTURE.md §10.12](docs/technical/ARCHITECTURE.md#1012-d-12--nom-du-produit--approuvée)) est une application web qui aide chacun à **gérer ses abonnements et ses dépenses récurrentes** : combien ils coûtent par mois et par an, quand ils se renouvellent, et où part l'argent.

L'utilisateur saisit ses abonnements ; l'application calcule et suit. EasyPay **n'accède pas** aux comptes bancaires et **ne détecte pas** automatiquement les paiements.

## Fonctionnalités prévues (MVP)

- Tableau de bord : totaux mensuels et annuels estimés, prochains renouvellements, répartition par catégorie.
- Gestion des abonnements : ajout, modification, suppression, statut, suivi activable.
- Calculs fiables : normalisation des fréquences, multi-devises (dont XOF/FCFA), échéances.
- Calendrier des renouvellements et export vers votre agenda (.ics).
- Statistiques.
- Thèmes clair et sombre, mobile et desktop, accessible.
- Interface en français et en anglais dès le MVP (décision D-05).
- Données stockées sur votre appareil, export/import de sauvegarde.

Détail : [docs/product/REQUIREMENTS.md](docs/product/REQUIREMENTS.md).

## Documentation

| Document | Contenu |
|---|---|
| [PROJECT_RULES.md](PROJECT_RULES.md) | Règles de collaboration, de développement, Definition of Done |
| [docs/product/PRODUCT_VISION.md](docs/product/PRODUCT_VISION.md) | Problème, vision, positionnement, public |
| [docs/product/REQUIREMENTS.md](docs/product/REQUIREMENTS.md) | Exigences fonctionnelles et non fonctionnelles, règles de calcul |
| [docs/product/ROADMAP.md](docs/product/ROADMAP.md) | Étapes de réalisation |
| [docs/design/DESIGN_SYSTEM.md](docs/design/DESIGN_SYSTEM.md) | Tokens (couleurs, typo, espacements…) et composants |
| [docs/design/UI_UX_GUIDELINES.md](docs/design/UI_UX_GUIDELINES.md) | Règles d'expérience, accessibilité, microcopie |
| [docs/product/COMPETITIVE_ANALYSIS.md](docs/product/COMPETITIVE_ANALYSIS.md) | Analyse concurrentielle courte |
| [docs/product/ACCEPTANCE_CRITERIA.md](docs/product/ACCEPTANCE_CRITERIA.md) | Critères d'acceptation du MVP, par exigence |
| [docs/design/USER_FLOWS.md](docs/design/USER_FLOWS.md) | Parcours utilisateurs détaillés |
| [docs/design/mockups/index.html](docs/design/mockups/index.html) | Maquette interactive (données fictives, pas de code applicatif) |
| [docs/technical/ARCHITECTURE.md](docs/technical/ARCHITECTURE.md) | Architecture, limites sans backend, registre des décisions techniques (D-01 à D-15 approuvées) |
| [docs/management/TASKS.md](docs/management/TASKS.md) | Tâches par priorité |
| [docs/management/PROGRESS.md](docs/management/PROGRESS.md) | Journal d'avancement |

## Choix techniques

**Approuvés** (registre des décisions, [ARCHITECTURE.md §10](docs/technical/ARCHITECTURE.md#10-registre-des-décisions-techniques)) :

- React, TypeScript en mode strict et Vite, application monopage statique (D-01) ;
- IndexedDB avec Dexie pour le stockage local (D-02) ;
- état React natif, et Zustand uniquement pour l'état d'interface partagé ; Dexie reste la source de vérité des données (D-03) ;
- police Inter auto-hébergée (D-10) ;
- pnpm comme gestionnaire de paquets (D-15) ;
- hébergement sur Cloudflare Pages (D-09).

**Retenus le 2026-12-23** (tâche T-024, par délégation du Product Owner) : Tailwind CSS, Radix UI avec nos propres styles, Lucide, Zod, React Router, `vite-plugin-pwa` pour la PWA exigée par NFR-06, Vitest, Testing Library, Playwright et Biome. Graphiques, calendrier, dates et traductions sont réalisés sans bibliothèque. Analyse et alternatives : [ARCHITECTURE.md §3](docs/technical/ARCHITECTURE.md#3-analyse-des-technologies-proposées).

## Équipe

- **Product Owner** : Fabrice Diédhiou — décisions finales.
- **Chef de projet** : coordination, priorités, revues.
- **Développement** : Claude.

## Sécurité

Ce dépôt est public. N'y ajoutez jamais de mot de passe, clé API, token ni donnée personnelle. Voir [PROJECT_RULES.md](PROJECT_RULES.md#4-sécurité-et-confidentialité).

## Licence

Aucune licence pour le moment (décision D-13, approuvée le 2026-12-20 — voir [ARCHITECTURE.md §10.13](docs/technical/ARCHITECTURE.md#1013-d-13--licence-du-dépôt--approuvée)). Le dépôt est public, mais sa publication n'autorise ni la réutilisation, ni la modification, ni la redistribution du code : tous droits réservés au titulaire des droits d'auteur, sous réserve des droits prévus par la loi. Les dépendances conservent leurs propres licences.
