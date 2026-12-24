# Architecture technique — Ritmelia

> Statut : **Décisions D-01 à D-15 approuvées** — D-01 (stack front, 2026-12-17), D-02 (stockage local, 2026-12-20), D-03 (gestion de l'état, 2026-12-20), D-04 (devises, 2026-12-20), D-05 (langues, 2026-12-20), D-06 (modèle économique, 2026-12-20), D-07 (statut et suivi, 2026-12-20), D-08 (arrondi financier, 2026-12-20), D-09 (hébergement, 2026-12-20), D-10 (police, 2026-12-20), D-11 (ton rédactionnel, 2026-12-20), D-12 (nom du produit, 2026-12-20), D-13 (licence du dépôt, 2026-12-20), D-14 (analytics, 2026-12-20) et D-15 (gestionnaire de paquets, 2026-12-20) sont **approuvées** (voir §10) ; aucune décision du registre ne reste en attente. Document validé par le Product Owner à la clôture de la phase 2, le 2026-12-23 (T-010)
> Dernière mise à jour : 2026-12-23
> Décideurs : Fabrice Diédhiou (Product Owner) · Chef de projet (PM)
> Rédaction : Claude (développeur)

## 1. Contexte et contraintes

- Application web de suivi d'abonnements, saisie manuelle, calculs automatiques.
- Première version **local-first, sans backend personnalisé** (décision de cadrage).
- Exigences fortes : rapidité, responsive, accessibilité, maintenabilité, évolutivité vers un backend ultérieur.
- Dépôt **public** : aucun secret, aucune donnée personnelle.
- Équipe réduite : la simplicité et la quantité de dépendances comptent autant que la performance.

## 2. Vue d'ensemble

```
┌──────────────────────── Navigateur (PWA) ────────────────────────┐
│                                                                  │
│  UI (React + composants design system)                           │
│     │  lit / déclenche                                           │
│     ▼                                                            │
│  Hooks applicatifs (features/*)  ──►  État UI (Zustand, minimal) │
│     │                                                            │
│     ▼                                                            │
│  Domaine pur (TypeScript, sans React ni navigateur)              │
│     • normalisation des coûts  • échéances  • devises  • schémas │
│     │                                                            │
│     ▼                                                            │
│  Persistance (repository) ──► IndexedDB (via Dexie)              │
│                                                                  │
│  Service worker (cache hors ligne)                               │
└──────────────────────────────────────────────────────────────────┘
        ▲ fichiers statiques uniquement
   Hébergement statique (Cloudflare Pages, D-09)
```

Point clé : le **domaine métier est isolé** (fonctions pures, testables sans navigateur). La persistance passe par une interface `SubscriptionRepository` : remplacer IndexedDB par une API distante plus tard ne touchera ni l'UI ni les calculs.

## 3. Analyse des technologies proposées

**Statut des choix** : ✅ **Retenu** = approuvé par une décision du registre (§10), ou décidé le 2026-12-23 par délégation du Product Owner lorsque T-024 est cité ; ➖ **Non retenu** = écarté. Les avis de l'analyse initiale sont conservés dans la colonne « Justification ».

| Techno proposée | Avis | Justification | Alternatives sérieuses |
|---|---|---|---|
| **React** | ✅ **Retenu** (D-01) | Écosystème le plus large (accessibilité, graphiques, tests), recrutement facile. | Svelte/SvelteKit (bundle plus léger, écosystème plus petit) ; Vue (équivalent, moins de primitives accessibles prêtes). |
| **TypeScript** | ✅ **Retenu** (D-01) | Mode `strict` ; types du domaine partagés partout. | — |
| **Vite** | ✅ **Retenu** (D-01) | SPA statique, build rapide, pas de serveur requis. | **Next.js** : SSR inutile sans backend ni SEO applicatif, ajoute de la complexité. À reconsidérer seulement si un site marketing + backend arrivent dans le même projet. |
| **Tailwind CSS** | ✅ **Retenu** (T-024), avec conditions | Rapide, cohérent si branché sur **nos tokens** (variables CSS). Risque : classes arbitraires qui contournent le design system → interdites, par une règle de lint si l'outil le permet, sinon en revue. Version 4, dont le thème est branché sur nos variables CSS. | CSS Modules + variables CSS (zéro dépendance, plus verbeux). |
| **shadcn/ui** | ➖ **Non retenu** (T-024) | Ce n'est pas une dépendance mais du code copié, basé sur **Radix UI** (accessibilité solide : focus, clavier, ARIA). **Risque majeur : l'aspect « shadcn par défaut » est exactement l'apparence générique que le PO veut éviter.** **Retenu à la place : Radix UI directement**, sans style par défaut, avec nos propres styles et tokens. Un composant n'est ajouté que lorsqu'un écran en a besoin ; les éléments HTML natifs sont préférés quand ils suffisent (par exemple le champ de date). | Radix seul + styles maison (**retenu**) ; React Aria (Adobe, accessibilité excellente, plus verbeux) ; Mantine (complet mais style difficile à s'approprier). |
| **Zustand** | ✅ **Retenu** (D-03), rôle réduit | Les données vivent dans IndexedDB ; les dupliquer dans un store global crée des incohérences. Recommandation : Zustand **uniquement pour l'état d'interface** (thème, filtres). Les données se lisent via les requêtes réactives de Dexie (`useLiveQuery`). *Analyse initiale : Zustand pouvait s'avérer superflu (React Context suffit pour 2–3 valeurs).* D-03 (§10.3) a depuis retenu Zustand pour l'état d'interface partagé. | React Context ; TanStack Query (pertinent surtout avec une API distante). |
| **IndexedDB** | ✅ **Retenu** (D-02) | Stockage durable, asynchrone, volumineux. `localStorage` est synchrone, limité, sans schéma. | localStorage (trop limité) ; OPFS + SQLite WASM (puissant, surdimensionné ici). |
| *(ajout)* **Dexie.js** | ✅ **Retenu** (D-02) | L'API IndexedDB brute est verbeuse et sujette aux erreurs. Dexie apporte versions de schéma, migrations, requêtes réactives. ~30 Ko gzip. | `idb` (plus léger, sans réactivité ni migrations structurées). |
| *(ajout)* **Zod** | ✅ **Retenu** (T-024) | Validation à chaque frontière : formulaires, **import de fichiers**, données relues depuis IndexedDB. Les types TS sont inférés des schémas. Bibliothèque pure, autorisée dans `domain/`. | Valibot (plus léger, API proche). |
| **Recharts** | ➖ **Non retenu** (T-024) | API React simple. Poids notable (~100 Ko gzip avec d3) → **chargé uniquement sur la page Statistiques** (lazy loading). Accessibilité limitée → alternative textuelle obligatoire. **Retenu à la place : graphiques maison en HTML, CSS et SVG.** Le MVP n'a besoin que de barres horizontales, de classements et de comparaisons (FR-04, FR-50 à FR-52). À réexaminer pour le graphique d'évolution (FR-53, après le MVP). | Chart.js (canvas, léger) ; visx (bas niveau) ; graphiques SVG maison pour 2–3 graphiques simples (zéro dépendance). |
| **date-fns** | ➖ **Non retenu** (T-024) | Fonctions pures, importables à l'unité. Attention : la logique « jour d'ancrage » (REQUIREMENTS §3.2) reste à écrire et tester nous-mêmes. **Retenu à la place : un petit module de dates civiles dans `domain/`**, testé en premier ; l'affichage passe par `Intl.DateTimeFormat`. | Temporal API (pas encore disponible partout) ; Day.js. |
| **PWA** | PWA exigée par NFR-06 ; outillage `vite-plugin-pwa` ✅ **Retenu** (T-024) | Installable, hors ligne. Via `vite-plugin-pwa` (Workbox). | — |
| *(ajout)* **React Router** | ✅ **Retenu** (T-024) | Navigation entre les cinq sections, adresses partageables et bouton retour. Utilisé comme simple bibliothèque côté client, sans son mode framework. | TanStack Router ; routage maison (accessibilité et historique à gérer soi-même). |
| *(ajout)* **Calendrier** | ✅ **Composant maison** (T-024) | Vue mensuelle en lecture seule (FR-30) et liste (FR-31) : une grille accessible suffit, sans bibliothèque. | FullCalendar, react-day-picker (poids et style à reprendre). |
| **Vercel** | ➖ Non retenu (D-09 : **Cloudflare Pages**, §10.9) | *Analyse initiale :* déploiement Git simple : chaque push sur `main` peut déclencher un déploiement automatique. Les déploiements de prévisualisation (par branche ou PR) existent mais ne font pas partie du workflow courant, qui se fait directement sur `main`. Pour un site 100 % statique, Netlify et Cloudflare Pages offrent l'équivalent. Choix sans conséquence technique forte (D-09). | Netlify, Cloudflare Pages, GitHub Pages. |

### Outillage complémentaire

Outils retenus le 2026-12-23 (T-024, par délégation du Product Owner). La **CI GitHub Actions**, qui effectue ses vérifications après les push sur `main`, était déjà confirmée par le Product Owner dans les modalités d'application de D-09 approuvées le 2026-12-21 (§10.9, point 1).

| Outil | Rôle |
|---|---|
| **Vitest** | Tests unitaires (domaine) et de composants. |
| **Testing Library** | Tests de composants orientés utilisateur. |
| **Playwright** + **@axe-core/playwright** | Tests de bout en bout et audit d'accessibilité automatisé (clair et sombre, mobile et desktop). |
| **Biome** | Qualité et format, avec un seul outil. Préféré à ESLint + Prettier : au 2026-12-23, le module d'accessibilité `eslint-plugin-jsx-a11y` (6.10.2) ne déclare pas la prise en charge d'ESLint 10, la version courante, alors que Biome intègre des règles d'accessibilité. |
| **GitHub Actions** | CI : lint, typecheck, tests, build à chaque push sur `main`. La CI s'exécute après le push : les vérifications lancées localement avant chaque commit restent la première barrière, et un échec de CI se corrige par un nouveau commit. |
| **Lucide** | Icônes, importées une par une. |
| Fichiers de messages typés | Externalisation des textes (NFR-12), sans bibliothèque i18n (§10.5, points 1 et 2). |

**Versions** : Node.js 26 (LTS) et pnpm 12 (§10.15). Versions exactes fixées par T-100 le 2026-12-23 : Node.js 26.15.1 (`.node-version`), pnpm 12.30.1 et chaque dépendance (`package.json`, `pnpm-lock.yaml`). Seules les dépendances utiles au socle sont installées ; les autres outils retenus (Tailwind CSS, Radix UI, Lucide, Zod, React Router, Dexie, Zustand, `vite-plugin-pwa`) le seront avec la première tâche qui en a besoin.

Chaque dépendance sera justifiée dans le message du commit qui l'ajoute et dans le compte rendu de la tâche (voir [PROJECT_RULES.md](../../PROJECT_RULES.md)).

**Revue technique** : le travail courant est commité directement sur `main`. Le chef de projet relit chaque commit à partir de son compte rendu ; une correction se fait par un nouveau commit, sans réécriture de l'historique. Les choix architecturaux majeurs restent soumis à la validation préalable du Product Owner (§10).

## 4. Structure du code

```
src/
├── app/            # Point d'entrée, routes, providers, layout
├── domain/         # Métier pur : types, schémas de validation, calculs (aucun import React/DOM)
│   ├── money/      # Montants en unités mineures, formatage, devises ISO 4217
│   ├── billing/    # Normalisation des cycles, calcul des échéances
│   ├── backup/     # Format du fichier de sauvegarde, fusion, rappel
│   └── subscription/
├── data/           # Repository, Dexie, migrations, export/import
├── features/       # dashboard/, subscriptions/, calendar/, stats/, settings/
├── components/ui/  # Composants du design system (restylés)
├── assets/fonts/   # Police Inter et sa licence (D-10)
├── styles/         # Tokens CSS (clair/sombre), base
├── i18n/           # Messages typés, un dossier par langue (fr/, en/)
└── lib/            # Utilitaires génériques
tests/e2e/          # Tests de bout en bout (Playwright)
```

Règle de dépendance : `features → domain, data, components` ; `data → domain` ; `domain → rien`.

`domain → rien` signifie que le domaine ne dépend d'aucune autre couche de l'application (`data/`, `features/`, `components/`, `app/`), ni de React, ni des API du navigateur (D-01). Une seule bibliothèque pure y est autorisée : Zod, pour les schémas de validation (T-024). Les dates civiles y sont traitées par un module maison.

## 5. Données

- Modèle : voir [REQUIREMENTS.md §1](../product/REQUIREMENTS.md#1-modèle-de-données-dun-abonnement).
- **Montants en entiers (unités mineures)** : élimine les erreurs d'arrondi des flottants (`0.1 + 0.2 ≠ 0.3`).
- **Dates civiles `YYYY-MM-DD`** : évite qu'un abonnement « glisse » d'un jour selon le fuseau.
- Préparation à la synchronisation future : UUID, `updatedAt`.
- **Historique et suppression** (arbitrage C2 de l'audit T-010, approuvé par le PO le 2026-12-20, [REQUIREMENTS.md §1.1](../product/REQUIREMENTS.md#11-historique-et-suppression-des-données)) :
  - l'historique des changements de prix et de statut est conservé **dès le MVP**, tant que l'abonnement existe, et les anciennes valeurs peuvent être retrouvées ; le graphique d'évolution (FR-53) est reporté après le MVP ;
  - **aucun champ `deletedAt`** ni mécanisme de suppression logique au MVP, sans besoin fonctionnel approuvé ;
  - la suppression d'un abonnement est annulable pendant **5 secondes** (FR-12), puis définitive ; la suppression définitive efface aussi **tout l'historique associé** à cet abonnement, sans donnée historique orpheline ;
  - la suppression totale (FR-62) efface réellement toutes les données locales conservées dans IndexedDB (abonnements, historiques, paramètres et autres données) ; aucun historique ne subsiste.
- **Schéma versionné** (Dexie `version(n)`) ; chaque migration a un test.
- **Export JSON** avec `schemaVersion` ; l'import valide les données avec Zod et refuse sans rien modifier en cas d'erreur.

## 6. Sécurité (dans les limites d'une app côté client)

- Aucune clé, token ou secret dans le dépôt ou le bundle. Tout ce qui est dans le bundle est public.
- **Content Security Policy** stricte via en-têtes d'hébergement (`default-src 'self'`, pas de `unsafe-eval`). Le script anti-flash de thème doit être compatible (hash CSP).
  - Règles dans `public/_headers`, lues par Cloudflare Pages et par `pnpm preview` : les tests dans le navigateur passent donc avec elles. Aucun `unsafe-inline` ni `unsafe-eval`. Si le script de `index.html` change, son empreinte doit être mise à jour.
- Aucune injection HTML (`dangerouslySetInnerHTML` interdit sauf justification revue).
- Fichiers importés traités comme non fiables : taille maximale, validation stricte.
- Dépendances : versions verrouillées (lockfile), Dependabot, `pnpm audit` en CI (D-15).
- **Limite assumée** : les données IndexedDB sont en clair sur l'appareil ; toute personne ayant accès à la session du navigateur peut les lire. Le chiffrement local par mot de passe est possible mais complexe (gestion de clé, perte de mot de passe = perte des données) → non recommandé pour le MVP.

## 7. Performance

- Code splitting par route ; pages Calendrier et Statistiques chargées à la demande ; aucune bibliothèque de graphiques ni de calendrier (§3).
- Police auto-hébergée, `font-display: swap`, sous-ensemble défini en §10.10.
- Budgets vérifiés en CI (JavaScript initial ≤ 200 Ko gzip, NFR-01) et Lighthouse avant chaque jalon.

## 8. Limites d'une architecture sans backend

Ces limites doivent être **connues du PO et expliquées aux utilisateurs**.

| Sujet | Ce qui est possible sans backend | Ce qui ne l'est pas | Solution future |
|---|---|---|---|
| **Synchronisation entre appareils** | Export/import manuel d'un fichier. | Synchronisation automatique ; les données d'un téléphone n'apparaissent pas sur l'ordinateur. | Backend (ex. Supabase, ou API maison) + comptes ; ou moteur de sync local-first (ex. ElectricSQL, Replicache) — à étudier. |
| **Comptes utilisateurs** | Aucun compte (choix positif pour la vie privée). | Connexion, récupération de compte. | Fournisseur d'authentification (Supabase Auth, Clerk, Auth.js…). |
| **Sauvegardes** | Export manuel ; rappel de sauvegarde. | Sauvegarde automatique. **Risque réel de perte** : effacement des données du navigateur, mode privé, changement d'appareil. Safari peut aussi purger le stockage d'un site non utilisé depuis 7 jours s'il n'est pas installé en PWA. `navigator.storage.persist()` réduit ce risque sans l'éliminer. | Sauvegarde serveur chiffrée. |
| **Notifications** | Rappels visibles dans l'app ; notification système quand l'app est ouverte ; **export .ics** vers l'agenda de l'utilisateur (fiable : c'est son agenda qui alerte). | Notification fiable quand l'application est fermée : le Web Push exige un serveur d'envoi. Les API de déclenchement local (« Notification Triggers ») ont été abandonnées. Sur iOS, le push web n'existe que pour une PWA installée et nécessite aussi un serveur. | Backend + Web Push (VAPID) et/ou e-mails planifiés. |
| **Paiements Premium** | Rien de fiable. | Encaisser un paiement et **vérifier** un droit d'accès. Tout drapeau « premium » stocké côté client se modifie en 1 minute via les outils du navigateur. Une clé de licence vérifiée côté client se partage et se contourne. | Backend + prestataire de paiement (Stripe, Paddle ; pour l'Afrique de l'Ouest, étudier Wave, Orange Money, CinetPay, PayDunya), webhooks, droits vérifiés côté serveur. |
| **Protection des droits Premium** | — | **Aucune** protection possible. | Les fonctionnalités Premium doivent dépendre d'un service serveur (sync, rappels e-mail, sauvegarde) : ainsi, le Premium protège un **service rendu**, pas un simple affichage. |
| **Taux de change** | MVP : **aucune conversion** ; totaux, graphiques, répartitions, classements et comparaisons séparés par devise (arbitrage C1 de l'audit T-010, approuvé par le PO le 2026-12-20, [REQUIREMENTS.md §3.3](../product/REQUIREMENTS.md#33-multi-devises)). La conversion manuelle (D-04, §10.4) est reportée en P2 (FR-24, T-200), avec des taux saisis et datés par l'utilisateur. Aucune conversion automatique par API dans le périmètre approuvé. | Taux à jour automatiquement ; garantie de disponibilité ; clé API privée (toute clé dans le bundle est publique). | Éventuellement, des taux automatiques fournis par un service serveur (proxy avec cache) : à décider ultérieurement, hors MVP. |
| **Analytics / support** | MVP : **aucun outil d'analytics** (D-14, §10.14). *Analyse initiale : un outil sans cookie appelé depuis le client restait techniquement possible.* | Diagnostic des données d'un utilisateur ; mesure d'usage (activation, rétention). | Nouvelle décision du PO si un besoin de mesure apparaît. |

**Conséquence (décision D-06, approuvée le 2026-12-20, §10.6)** : le MVP est **entièrement gratuit**. Le Premium est conçu en même temps que le backend (phase 6), autour de services qui nécessitent réellement un serveur.

## 9. Évolution vers un backend (aperçu, non décidé)

L'interface `SubscriptionRepository` permet d'ajouter une implémentation distante. Options à comparer le moment venu : BaaS (Supabase : Postgres + Auth + fonctions ; Firebase) vs API maison. Recommandation préliminaire : BaaS Postgres pour la vitesse de mise en œuvre, avec règles d'accès (RLS) testées.

## 10. Registre des décisions techniques

| ID | Décision | Recommandation | Bloquant pour |
|---|---|---|---|
| D-01 | Stack front | ✅ **APPROUVÉE** le 2026-12-17 : React + TypeScript (mode strict) + Vite (SPA). Détail en §10.1. | Phase 4.0 |
| D-02 | Stockage | ✅ **APPROUVÉE** le 2026-12-20 : IndexedDB avec Dexie. Détail en §10.2. | 4.2 |
| D-03 | État global | ✅ **APPROUVÉE** le 2026-12-20 : React natif (`useState`, `useReducer`) + Zustand pour l'état d'interface partagé ; Dexie reste la source de vérité des données métier. Détail en §10.3. | 4.0 |
| D-04 | Devises : conversion | ✅ **APPROUVÉE** le 2026-12-20 : totaux séparés par devise ; conversion facultative vers une devise de référence, avec des taux saisis manuellement et datés ; aucune API de change au MVP. Détail en §10.4. | 4.1 |
| D-05 | Langues au MVP | ✅ **APPROUVÉE** le 2026-12-20 (option B) : français et anglais dès le MVP, langue choisie dans les paramètres et conservée, traductions centralisées, formats régionaux respectés. Détail en §10.5. | 4.0 |
| D-06 | Premium | ✅ **APPROUVÉE** le 2026-12-20 (option C) : MVP entièrement gratuit, sans paiement ni Premium actif ; modèle Premium anticipé et développé seulement après validation du périmètre backend. Détail en §10.6. | Roadmap |
| D-07 | Statut vs suivi | ✅ **APPROUVÉE** le 2026-12-20 (option B) : deux champs distincts et indépendants, `status` (état réel) et `tracked` (choix de suivi), sans champ `archived`. Détail en §10.7. | 4.1 |
| D-08 | Arrondi financier | ✅ **APPROUVÉE** le 2026-12-20 (option D) : calculs exacts, précision intermédiaire conservée, arrondi bancaire Half Even au résultat final, à l'unité mineure de chaque devise (ISO 4217). Détail en §10.8. | 4.1 |
| D-09 | Hébergement | ✅ **APPROUVÉE** le 2026-12-20 (option A) : **Cloudflare Pages** pour le MVP, déploiement continu depuis GitHub sur `main`, CDN Cloudflare, HTTPS, offre gratuite privilégiée ; aucun autre service Cloudflare adopté. Détail en §10.9. | 4.0 |
| D-10 | Police | ✅ **APPROUVÉE** le 2026-12-20 (option A) : **Inter auto-hébergée**, police principale, sans service tiers, licence SIL OFL 1.1 conservée avec les fichiers. Détail en §10.10. | 3 |
| D-11 | Ton | ✅ **APPROUVÉE** le 2026-12-20 (option A) : ton **professionnel et formel**, **vouvoiement** systématique en français, formulations claires et courtoises, cohérence entre français et anglais. Détail en §10.11. | 3 |
| D-12 | **Nom du produit** | ✅ **APPROUVÉE** le 2026-12-20 (option B) : « EasyPay » est **abandonné comme nom définitif** ; il reste un **nom de travail provisoire**. Une nouvelle identité sera recherchée et choisie ultérieurement par le PO, après vérification des marques et domaines. Détail en §10.12. | Lancement public |
| D-13 | Licence du dépôt | ✅ **APPROUVÉE** le 2026-12-20 (option D) : **aucune licence pour le moment** ; le dépôt peut rester public, aucun fichier de licence open source n'est ajouté, tous droits réservés au titulaire des droits d'auteur. Détail en §10.13. | Aucun |
| D-14 | Analytics | ✅ **APPROUVÉE** le 2026-12-20 (option A) : **aucun outil d'analytics au MVP**, aucun suivi statistique des visiteurs ni collecte comportementale par un tiers ; toute intégration future exigera une nouvelle décision du PO. Détail en §10.14. | 4.6 |
| D-15 | Gestionnaire de paquets | ✅ **APPROUVÉE** le 2026-12-20 (option B) : **pnpm**, gestionnaire officiel du projet ; `pnpm-lock.yaml` versionné ; npm et Yarn non utilisés ; versions de Node.js et pnpm à fixer avant l'initialisation technique. Détail en §10.15. | 4.0 |

### 10.1 D-01 — Stack front : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-17.
- **Technologies retenues** :
  - **React** pour l'interface ;
  - **TypeScript en mode strict** (`"strict": true`) ;
  - **Vite** comme outil de build. L'application est une SPA statique.
- **Justification** :
  - React offre l'écosystème le plus large pour l'accessibilité, les graphiques et les tests.
  - Le mode strict de TypeScript détecte à la compilation les erreurs de types et de valeurs nulles. C'est essentiel pour des calculs financiers.
  - Vite produit un site statique sans serveur, adapté à l'architecture local-first sans backend, avec un build rapide.
  - Next.js et le rendu serveur n'apportent rien tant qu'il n'y a ni backend ni besoin de référencement de l'application (§3).
- **Principes d'architecture associés** :
  1. **Composants réutilisables** : l'interface est construite à partir de composants génériques du design system (`components/ui/`). Ces composants sont composés dans les écrans des fonctionnalités (`features/`).
  2. **Séparation en trois couches**, avec des dépendances dans un seul sens (§2, §4) :
     - **Interface utilisateur** (`app/`, `features/`, `components/`) : affichage et interactions. Elle ne contient aucune règle métier.
     - **Logique métier** (`domain/`) : fonctions TypeScript pures (calculs, validation, devises, échéances). Elle ne dépend ni de React ni du navigateur et est testable isolément.
     - **Couche de stockage** (`data/`) : persistance derrière une interface de repository. On peut remplacer le stockage sans modifier l'interface ni la logique métier.
  3. **Règle de dépendance** : l'interface dépend du métier et du stockage ; le stockage dépend du métier ; le métier ne dépend de rien.
- **Hors périmètre de cette décision** : le choix du stockage (D-02, approuvée depuis, §10.2), de la gestion d'état (D-03, approuvée depuis, §10.3), de l'hébergement (D-09, approuvée depuis, §10.9) et du gestionnaire de paquets (D-15, approuvée depuis, §10.15).

### 10.2 D-02 — Stockage local : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **IndexedDB avec Dexie**, pour le stockage des données du MVP.
- **Justification** :
  - **IndexedDB** est le moteur de stockage local intégré au navigateur : durable, adapté aux données structurées, sans dépendance à un serveur.
  - **Dexie** simplifie son utilisation depuis TypeScript : API plus lisible que l'API IndexedDB brute, typage des tables, gestion des versions de schéma.
- **Conséquences et règles associées** :
  1. **Stockage local au navigateur** : l'application fonctionne **sans backend**.
  2. **Données couvertes** : abonnements, paramètres et autres données structurées de l'application.
  3. **Versions de la base** : la gestion des versions du schéma (et des migrations entre versions) doit être prévue dès la première version (§5).
  4. **Opérations asynchrones** : toutes les lectures et écritures sont asynchrones ; l'interface ne doit jamais supposer un accès synchrone aux données.
  5. **Pas de synchronisation entre appareils** : les données restent sur le navigateur et l'appareil où elles ont été saisies. Aucun mécanisme de synchronisation cloud n'est introduit par cette décision.
  6. **Export et import restent nécessaires** (FR-60, FR-61) pour permettre à l'utilisateur de sauvegarder et de restaurer ses informations, ou de les transférer manuellement vers un autre appareil (limites détaillées en §8).
  7. **Accès par la couche de stockage** : conformément à D-01, Dexie n'est utilisé que dans la couche `data/`, derrière l'interface de repository ; l'interface et la logique métier n'y accèdent pas directement.
- **Hors périmètre de cette décision** : la gestion d'état (D-03) et toute solution de synchronisation ou de sauvegarde distante, qui nécessiterait un backend (§9). L'installation de Dexie interviendra lors du développement, avec la justification prévue par les règles du projet.

### 10.3 D-03 — Gestion de l'état : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **React natif + Zustand**.
  - **React** (`useState`, `useReducer`) pour les états locaux des composants.
  - **Zustand** pour les états d'interface partagés entre plusieurs composants ou pages.
  - **IndexedDB avec Dexie** (D-02) reste la **source de vérité** pour les données métier persistantes.
- **Justification** :
  - Les données métier vivent déjà dans IndexedDB : les recopier dans un store global créerait deux sources de vérité et des incohérences (§3).
  - La plupart des états de l'interface sont locaux (champ de formulaire, ouverture d'une modale, onglet actif) : les hooks natifs de React suffisent, sans dépendance supplémentaire.
  - Pour les rares états d'interface partagés, Zustand évite de faire circuler des props sur plusieurs niveaux et limite les re-rendus inutiles, avec une API légère et bien typée en TypeScript.
- **Responsabilités de React** :
  - Tout état **simple et local** à un composant reste dans React (`useState`, ou `useReducer` pour une logique d'état plus riche).
  - Un état n'est remonté qu'au niveau nécessaire ; on ne le déplace dans Zustand que si le partage le justifie.
- **Responsabilités de Zustand** :
  - Zustand n'est utilisé **que lorsque le partage d'un état d'interface entre plusieurs composants ou pages le justifie** (par exemple des préférences d'affichage ou des filtres partagés pendant la session).
  - Il ne contient que de l'**état d'interface** : pas de logique métier, pas d'accès direct à Dexie.
- **Séparation entre Zustand et Dexie** :
  - Dexie, derrière l'interface de repository de la couche `data/` (D-01, D-02), détient les données métier persistantes et en reste l'unique source de vérité.
  - Zustand ne persiste pas de données métier et n'est pas un cache de la base. Les écrans lisent les données métier via la couche de stockage.
- **Règles contre la duplication des données métier** :
  1. Les **abonnements**, les **paramètres persistants** et les autres **données métier** ne sont **jamais dupliqués dans Zustand**.
  2. Un store Zustand peut contenir un **identifiant** (par exemple l'abonnement sélectionné), jamais une copie de l'objet métier.
  3. Toute modification d'une donnée métier passe par la couche de stockage ; l'interface se met à jour à partir de celle-ci, et non à partir d'une copie en mémoire.
  4. Les valeurs dérivées (totaux, échéances) sont calculées par la logique métier (`domain/`) à partir des données stockées, pas stockées dans Zustand.
- **Conséquences architecturales** :
  - Le schéma du §2 reste valable : Zustand est limité à l'état d'interface, de façon minimale.
  - La séparation en trois couches (D-01) est préservée : Zustand appartient à la couche interface ; la logique métier ne dépend ni de React ni de Zustand.
  - La structure détaillée des stores n'est **pas définie par cette décision** : elle sera établie lors du développement, uniquement pour les besoins avérés. L'installation de Zustand interviendra à ce moment, avec la justification prévue par les règles du projet.
- **Hors périmètre de cette décision** : la structure détaillée des stores, le mécanisme de lecture réactive des données Dexie dans l'interface, la gestion des devises (D-04, approuvée depuis, §10.4) et les décisions D-05 à D-15 (approuvées depuis, §10.5 à §10.15).

### 10.4 D-04 — Gestion des devises : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **totaux séparés par devise, avec conversion manuelle facultative**. Aucune API de change ni conversion automatique externe n'est intégrée au MVP.
- **Justification** :
  - Additionner des montants de devises différentes produirait un total faux ; des totaux par devise restent exacts sans aucune donnée externe.
  - Une API de change exigerait un appel réseau, souvent une clé et un fournisseur tiers, ce qui contredit l'architecture locale sans backend (D-01, D-02) et la règle de vie privée du MVP (NFR-08).
  - Des taux saisis par l'utilisateur, datés, laissent la conversion possible pour ceux qui en ont besoin, sans présenter un taux de marché comme une donnée fiable.
- **Stockage des devises et des montants** :
  1. Chaque abonnement possède une devise identifiée par son **code ISO 4217** (`XOF`, `EUR`, `USD`, etc.).
  2. Les montants sont stockés en **unités mineures entières** (`amountMinor`, [REQUIREMENTS.md §1](../product/REQUIREMENTS.md#1-modèle-de-données-dun-abonnement), §5). Le nombre de décimales vient de la norme ISO 4217 pour chaque devise : on ne suppose **jamais** deux décimales pour toutes (par exemple XOF = 0, EUR = 2).
  3. Aucun calcul financier direct en nombres flottants (§5).
- **Calcul des totaux par devise** :
  1. Les totaux **mensuels et annuels** sont calculés **séparément pour chaque devise**.
  2. **Aucun montant de devises différentes n'est additionné directement** ([REQUIREMENTS.md §3.3](../product/REQUIREMENTS.md#33-multi-devises), FR-23).
  3. Les règles de normalisation et d'arrondi existantes s'appliquent à chaque total ([REQUIREMENTS.md §3](../product/REQUIREMENTS.md#3-règles-de-calcul-référence-pour-les-tests)) ; les règles d'arrondi relèvent de D-08, approuvée depuis (§10.8).
- **Conversion manuelle facultative** (FR-24) :
  1. L'utilisateur **peut**, s'il le souhaite, définir une **devise de référence**. Sans devise de référence, seuls les totaux par devise sont affichés.
  2. La conversion repose uniquement sur des **taux saisis manuellement** par l'utilisateur.
  3. Chaque taux manuel est associé à une **date de mise à jour**, conservée avec lui et visible lors de son utilisation.
- **Montants d'origine et estimations converties** :
  1. Les montants convertis sont présentés comme des **estimations**, jamais comme des montants réellement facturés.
  2. Les **montants d'origine**, dans leur devise, restent **toujours accessibles**. La conversion n'en remplace aucun et ne modifie pas les données stockées.
- **Conséquences architecturales** :
  - Les calculs de totaux et de conversion sont **isolés dans la couche métier `domain/`** (fonctions pures, testables sans navigateur), conformément à D-01.
  - La devise de référence et les taux manuels sont des données persistantes de l'utilisateur : ils relèvent du stockage local (D-02) et ne sont pas dupliqués dans un store d'interface (D-03).
  - Aucun appel réseau n'est introduit par cette décision ; le fonctionnement hors ligne n'est pas affecté.
- **Hors périmètre de cette décision** : le choix d'une bibliothèque de change ou d'un fournisseur externe de taux, les règles d'arrondi financier (traitées par D-08, approuvée depuis, §10.8), la structure détaillée des données de taux et l'interface de saisie, définies lors du développement.

### 10.5 D-05 — Langues de l'application : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option B — français et anglais dès le MVP**. L'application est accessible dans ces deux langues dès son lancement. (La proposition initiale, français seul au MVP puis anglais juste après, n'est pas retenue.)
- **Principes approuvés** :
  1. Les langues disponibles au lancement sont le **français** et l'**anglais**.
  2. L'utilisateur **choisit sa langue dans les paramètres**.
  3. Les traductions sont **centralisées dans des fichiers dédiés**.
  4. **Aucun texte d'interface n'est codé directement dans les composants**.
  5. Les **dates, nombres et formats régionaux** respectent les paramètres linguistiques appropriés.
  6. Le **choix de langue est conservé** après actualisation de l'application.
  7. L'architecture permet l'**ajout futur d'autres langues**.
- **Justification** : ouvrir le produit à un public international dès le lancement ; externaliser les textes dès le départ (déjà exigé par NFR-12) rend le coût de la seconde langue limité et évite une reprise de tous les composants après le MVP.
- **Cohérence avec les décisions approuvées** :
  - **D-01** : les textes relèvent de la couche interface ; la logique métier (`domain/`) ne produit pas de texte traduit et reste indépendante de la langue.
  - **D-02** : la langue choisie est un paramètre persistant de l'utilisateur ; elle relève du stockage local, qui couvre les paramètres.
  - **D-03** : la langue étant un paramètre persistant, elle n'est pas dupliquée comme donnée métier dans un store d'interface ; seule la langue active nécessaire à l'affichage est exposée à l'interface.
  - **D-04** : le formatage des montants reste fondé sur le code ISO 4217 de chaque devise ; la langue change la présentation (séparateurs, position du symbole), jamais le montant, la devise ni le nombre de décimales.
- **Conséquences** :
  - Tout nouveau texte d'interface est ajouté dans les deux langues ; une traduction manquante est une anomalie à corriger avant le commit.
  - Le formatage des dates et des nombres s'appuie sur les API natives du navigateur (`Intl`), déjà prévues ([REQUIREMENTS.md §3.3](../product/REQUIREMENTS.md#33-multi-devises)).
  - Les messages d'erreur, d'aide et d'accessibilité (libellés ARIA) sont traduits comme le reste de l'interface.
  - Les tâches de conception (maquettes) et de recette couvrent les deux langues, en particulier la longueur des textes.
- **Modalité d'application approuvée** (approuvée par le Product Owner le 2026-12-21, option A ; elle fixe le calendrier de mise en place sans modifier les principes ci-dessus) :
  - L'**infrastructure de traduction français/anglais est mise en place dès la phase 4.0** (socle, T-100).
  - Elle est **disponible avant le développement des fonctionnalités applicatives** ; chaque fonctionnalité livre ensuite ses textes en français et en anglais.
  - Le **choix de la bibliothèque** et les **détails techniques** (points 1 à 6 ci-dessous) n'étaient pas tranchés par cette modalité ; ils l'ont été le 2026-12-23.
  - La mise en œuvre fonctionnelle de FR-64 et NFR-12 (choix de la langue dans les paramètres, conservation du choix, formats régionaux) reste couverte par T-201.
- **Points techniques (arbitrés le 2026-12-23, par délégation du Product Owner)** ; ils précisent l'application de D-05 sans la modifier :
  1. **Bibliothèque i18n : aucune.** Des fichiers de messages typés en TypeScript suffisent pour deux langues. Le français sert de référence des clés : une clé absente en anglais provoque une erreur de compilation, donc avant le commit. Les pluriels utilisent `Intl.PluralRules`. `i18next` sera réexaminé si le nombre de langues ou la complexité des messages augmente nettement.
  2. **Organisation des fichiers** : un dossier par langue dans `i18n/` (`fr/`, `en/`), avec un fichier par fonctionnalité et un fichier commun. Les deux langues sont incluses dans l'application, donc disponibles hors ligne.
  3. **Langue au premier lancement** : la première langue des préférences du navigateur qui est le français ou l'anglais, toutes variantes régionales comprises ; sinon l'**anglais**. Le choix fait ensuite dans les paramètres prime toujours.
  4. **Format régional** : il suit la langue choisie, sans réglage séparé au MVP. Si le navigateur déclare une variante régionale de cette langue (par exemple `fr-SN`), elle est utilisée ; sinon `fr-FR` ou `en-US`. Le format ne change jamais le montant, la devise ni le nombre de décimales (D-04, D-08).
  5. **Conservation du choix, sans affichage de la mauvaise langue** : IndexedDB reste la **source de vérité** (D-02). Une **copie technique** de la langue et du thème, et d'eux seuls, est gardée dans `localStorage` pour être lue avant le premier rendu.
     - En cas d'écart, la valeur d'IndexedDB l'emporte et la copie est corrigée.
     - Aucune donnée d'abonnement n'y est placée. La suppression totale (FR-62) efface aussi cette copie.
     - Le script de thème exécuté avant le rendu est autorisé par un hash dans la Content Security Policy (§6).
  6. **Repli** : au MVP, une traduction manquante est bloquée à la compilation (point 1). Si une autre langue est ajoutée, le repli est l'**anglais**. Une clé technique n'est jamais affichée à l'utilisateur.
- **Hors périmètre de cette décision** : les langues autres que le français et l'anglais, la traduction des données saisies par l'utilisateur (noms d'abonnements, notes) et les décisions D-06 à D-15 (approuvées depuis, §10.6 à §10.15).

### 10.6 D-06 — Modèle économique Premium : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option C — MVP gratuit, modèle Premium anticipé et préparé pour le futur backend**.
- **Principes approuvés** :
  1. EasyPay est **entièrement gratuit** au lancement du MVP.
  2. **Toutes les fonctionnalités du périmètre MVP** sont accessibles gratuitement.
  3. **Aucun paiement** n'est proposé au lancement.
  4. **Aucun abonnement Premium** n'est actif au lancement.
  5. **Aucune limitation artificielle** n'est introduite pour pousser les utilisateurs à payer.
  6. Le **modèle commercial futur** est anticipé dans les spécifications.
  7. La **séparation entre fonctionnalités gratuites et Premium** doit pouvoir être intégrée ultérieurement.
  8. Le **système de paiement** et la **gestion des droits Premium** ne sont développés qu'**après validation du périmètre backend**.
- **Justification** : sans backend, un droit Premium ne peut être ni encaissé ni vérifié de façon fiable ; tout contrôle côté client se contourne (§8). Lancer gratuitement permet de valider l'utilité du produit (phase 5) avant de construire la monétisation avec le serveur qui la rend fiable.
- **Cohérence avec les décisions approuvées** :
  - **D-01 / D-02** : application statique, données locales, sans backend : aucun paiement ni droit d'accès ne peut y être protégé ; D-06 n'en introduit aucun.
  - **D-03** : aucun indicateur « premium » n'est stocké dans un store d'interface ni dans les données locales au MVP.
  - **D-04 / D-05** : la gestion des devises et le choix de la langue (FR-64, MVP) ne sont pas modifiés ; les fonctionnalités du MVP qui en découlent sont gratuites comme les autres (principe 2).
  - Règle du projet : aucune vérification côté client n'est présentée comme un mécanisme de paiement ou de sécurité ([PROJECT_RULES.md §4](../../PROJECT_RULES.md#4-sécurité-et-confidentialité)).
- **Conséquences** :
  - Le MVP ne contient **aucun** écran de paiement, prix, période d'essai, paywall, quota, fonctionnalité verrouillée ni bannière incitant à payer.
  - La séparation en couches (D-01) et le repository (§2, §9) permettent d'ajouter plus tard des services serveur sans réécrire l'interface ni la logique métier. La séparation gratuit / Premium sera conçue à ce moment, avec des droits **vérifiés côté serveur**.
  - Le modèle de données anticipe déjà la synchronisation (UUID, `updatedAt`, §5), sans suppression logique au MVP (arbitrage C2), ce qui prépare les services qu'un futur Premium pourrait offrir.
- **Points reportés à la phase 6** (report confirmé le 2026-12-23, par délégation du Product Owner ; aucun n'est nécessaire au MVP) :
  1. **Périmètre du Premium** : la piste documentée en §8 (Premium fondé sur des services serveur, par exemple synchronisation, sauvegarde, rappels par e-mail) reste une **proposition**, à valider avec le périmètre backend.
  2. **Tarifs, périodicité et éventuelle période d'essai** : non définis.
  3. **Prestataire de paiement** : les pistes citées en §8 (Stripe, Paddle ; Wave, Orange Money, CinetPay, PayDunya pour l'Afrique de l'Ouest) sont des **propositions à étudier**, non retenues.
  4. **Spécification du modèle commercial** (principe 6) : rédigée avec le cadrage du backend (phase 6), après les retours utilisateurs de la phase 5, puis soumise au PO.
- **Hors périmètre de cette décision** : le choix d'un backend (§9), la tarification, le prestataire de paiement et les décisions D-07 à D-15 (approuvées depuis, §10.7 à §10.15).

### 10.7 D-07 — Statut et suivi des abonnements : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option B — deux champs distincts, `status` et `tracked`** ([REQUIREMENTS.md §1](../product/REQUIREMENTS.md#1-modèle-de-données-dun-abonnement)).
- **Principes approuvés** :
  1. `status` représente l'**état réel** de l'abonnement (`active`, `paused`, `cancelled`).
  2. `tracked` indique si l'utilisateur **souhaite continuer à suivre** cet abonnement dans EasyPay.
  3. Ces deux informations sont **indépendantes**.
  4. Un abonnement **résilié** (`cancelled`) **peut rester suivi**, pour conserver son historique.
  5. Un abonnement **actif** peut **ne plus être suivi**.
  6. **Aucun champ `archived`** n'est ajouté par cette décision.
  7. Les règles métier précises liées à `tracked = false` doivent rester **cohérentes avec les exigences existantes**.
- **Justification** : le statut décrit le service chez le fournisseur ; le suivi décrit un choix de l'utilisateur dans EasyPay. Les fusionner en un seul champ empêcherait, par exemple, de garder l'historique d'un abonnement résilié ou de masquer un abonnement actif payé par un tiers.
- **Règles déjà fixées par les exigences existantes** (inchangées) :
  - Les dépenses mensuelles et annuelles estimées ne comptent que les abonnements **actifs et suivis** (FR-02).
  - Un abonnement non suivi est **exclu des totaux et des rappels** sans être supprimé (REQUIREMENTS §1, champ `tracked`).
  - Le suivi s'active et se désactive par l'utilisateur (FR-14) ; la liste se filtre par statut (FR-15) ; le tableau de bord compte les abonnements par statut (FR-01).
  - Le design system prévoit déjà les badges `Actif`, `En pause`, `Annulé` et `Non suivi` ([DESIGN_SYSTEM.md §6.7](../design/DESIGN_SYSTEM.md#67-badges-de-statut)).
- **Règle d'inclusion approuvée** (approuvée par le Product Owner le 2026-12-21, option A ; elle arbitre les points ouverts 1 et 2 pour les fonctionnalités ci-dessous) :
  - Seuls les abonnements remplissant **simultanément** `status = active` **et** `tracked = true` sont inclus dans :
    1. les **cinq prochaines échéances** (FR-03) ;
    2. le **calendrier mensuel et la vue agenda** (FR-30, FR-31) ;
    3. l'**export `.ics`** (FR-32) ;
    4. les **indicateurs visuels de renouvellement imminent et les rappels in-app** (FR-40).
  - Sont donc exclus de ces fonctionnalités les abonnements en pause (`paused`), annulés (`cancelled`) et non suivis (`tracked = false`).
  - Cette exclusion **ne supprime aucune donnée** : l'abonnement et son historique sont conservés. Il réapparaît dans ces fonctionnalités dès que son statut redevient `active` et que son suivi est activé.
- **Exclusion des abonnements non suivis des indicateurs** (approuvée par le Product Owner le 2026-12-21, option A ; elle arbitre le point ouvert 2) :
  - Les abonnements dont `tracked = false` sont **exclus** de la **répartition des dépenses mensuelles par catégorie** (FR-04) et des **statistiques** FR-50 à FR-52.
  - Ils restent **conservés dans IndexedDB avec leur historique** ; l'exclusion concerne uniquement leur participation à ces indicateurs.
  - Si leur **suivi est réactivé**, ils peuvent réapparaître dans ces indicateurs, sous réserve des autres règles applicables.
  - Cette règle ne modifie pas la règle d'inclusion ci-dessus (FR-03, FR-30 à FR-32, FR-40).
- **Abonnements en pause ou annulés dans les indicateurs** (décidé par délégation du Product Owner le 2026-12-23, option A ; complète la règle précédente) :
  - La répartition par catégorie (FR-04) et les statistiques (FR-50 à FR-52) ne retiennent que les abonnements remplissant **simultanément** `status = active` **et** `tracked = true`, comme les dépenses estimées (FR-02).
  - Les abonnements en pause ou annulés en sont donc exclus, même s'ils sont suivis. Leurs données et leur historique sont conservés ; ils réapparaissent dans ces indicateurs s'ils redeviennent actifs et suivis.
  - Ainsi, le total de la répartition correspond à la dépense mensuelle affichée, sous réserve de l'arrondi (D-08).
- **Compteurs du tableau de bord (FR-01)** (approuvé par le Product Owner le 2026-12-21, option A ; arbitre le point ouvert 3) :
  - **Tous les abonnements enregistrés sont comptabilisés**, indépendamment de `tracked`.
  - Le **nombre total** inclut tous les abonnements ; le compteur des **actifs** inclut tous les abonnements `status = active`, celui des abonnements **en pause** tous les `status = paused`, celui des **annulés** tous les `status = cancelled` — suivis ou non.
  - Les compteurs décrivent l'ensemble des abonnements enregistrés et leur statut réel, et non uniquement ceux que l'utilisateur souhaite suivre.
  - Cette règle est **distincte** des règles d'inclusion ci-dessus : les échéances, le calendrier, l'export `.ics` et les rappels (FR-03, FR-30 à FR-32, FR-40) ne retiennent que les abonnements actifs et suivis ; la répartition par catégorie et les statistiques (FR-04, FR-50 à FR-52) ne retiennent également que les abonnements actifs et suivis (décision du 2026-12-23).
- **Avancement automatique de la date (FR-22)** (approuvé par le Product Owner le 2026-12-21, option B ; arbitre le point ouvert 4) :
  - L'avancement automatique de `nextRenewalDate` dépend **exclusivement du statut réel** (`status`), et non de `tracked`.
  - `status = active` : `nextRenewalDate` avance automatiquement lorsque la date est dépassée, conformément au mécanisme prévu par FR-22.
  - `status = paused` : la date **n'avance pas** automatiquement ; elle est conservée.
  - `status = cancelled` : la date **n'avance pas** automatiquement ; elle est conservée.
  - Lorsqu'un abonnement en pause **redevient actif**, l'avancement de sa date peut reprendre au prochain chargement de l'application si la date est dépassée.
  - La valeur de `tracked` n'intervient pas : un abonnement actif est concerné, qu'il soit suivi ou non.
  - Cette règle ne modifie pas les règles d'inclusion ci-dessus.
- **Filtre par suivi dans la liste (FR-15)** (approuvé par le Product Owner le 2026-12-21, option B ; arbitre le point ouvert 5) :
  - La liste principale des abonnements affiche **par défaut uniquement les abonnements suivis** (`tracked = true`).
  - L'utilisateur peut modifier ce filtre : **Suivis** (`tracked = true` uniquement), **Non suivis** (`tracked = false` uniquement) ou **Tous** (indépendamment de `tracked`).
  - Les abonnements non suivis restent **enregistrés et accessibles** ; ils ne sont ni supprimés ni archivés automatiquement.
  - Cette règle concerne uniquement le filtre de la liste et son affichage par défaut ; elle ne modifie aucune des règles ci-dessus (indicateurs, échéances, rappels, compteurs, avancement automatique des dates).
- **Valeurs par défaut à la création** (approuvé par le Product Owner le 2026-12-21 ; arbitre le point ouvert 7) :
  - Lors de la création d'un nouvel abonnement, les valeurs initiales sont **`status = active`** et **`tracked = true`**.
  - Cette règle ne modifie aucune des règles ci-dessus.
- **Cohérence avec les décisions approuvées** :
  - **D-01** : les règles d'inclusion (totaux, rappels) sont des fonctions pures de la couche `domain/`.
  - **D-02** : `status` et `tracked` sont stockés avec l'abonnement dans IndexedDB ; aucune migration n'est nécessaire puisque les deux champs figurent déjà dans le modèle.
  - **D-03** : ces champs sont des données métier ; ils ne sont pas dupliqués dans un store d'interface.
  - **D-04** : les totaux par devise s'appliquent aux seuls abonnements retenus par les règles ci-dessus.
  - **D-05** : les libellés de statut et de suivi sont traduits en français et en anglais.
  - **D-06** : aucun effet ; le suivi n'est pas lié à une offre payante.
- **Points (tous arbitrés)** :
  1. **Abonnements en pause ou résiliés mais suivis** dans les prochains renouvellements (FR-03), le calendrier (FR-30, FR-31), l'export `.ics` (FR-32) et les rappels (FR-40) : **arbitré le 2026-12-21**, voir la règle d'inclusion approuvée ci-dessus.
  2. **Abonnements non suivis** dans la répartition par catégorie (FR-04) et les statistiques (FR-50 à FR-52) : **arbitré le 2026-12-21**, voir l'exclusion des abonnements non suivis des indicateurs ci-dessus. (Leur exclusion du calendrier et de l'export `.ics` est également **arbitrée le 2026-12-21**, voir la règle d'inclusion approuvée ci-dessus.) Les abonnements en pause ou annulés mais suivis sont **arbitrés le 2026-12-23** : exclus eux aussi.
  3. **Compteurs du tableau de bord (FR-01)** : **arbitré le 2026-12-21**, voir les compteurs du tableau de bord ci-dessus (tous les abonnements comptabilisés, suivis ou non).
  4. **Avancement automatique de la date (FR-22)** pour un abonnement en pause ou résilié : **arbitré le 2026-12-21**, voir l'avancement automatique de la date ci-dessus (seuls les abonnements `status = active` avancent, suivis ou non).
  5. **Filtre par suivi** dans la liste et affichage par défaut des abonnements suivis (`tracked = true`) : **arbitré le 2026-12-21**, voir le filtre par suivi dans la liste ci-dessus (suivis affichés par défaut ; filtres Suivis, Non suivis, Tous).
  6. **Historique** : **couvert par l'arbitrage C2** (2026-12-20) : les changements de prix et de statut sont conservés dès le MVP, tant que l'abonnement existe ([REQUIREMENTS.md §1.1](../product/REQUIREMENTS.md#11-historique-et-suppression-des-données)). Le graphique d'évolution (FR-53) est reporté après le MVP.
  7. **Valeurs par défaut à la création** : **arbitré le 2026-12-21**, voir les valeurs par défaut à la création ci-dessus (`status = active`, `tracked = true`).
- **Hors périmètre de cette décision** : tout champ `archived`, la suppression (FR-12, inchangée) et les décisions D-08 à D-15 (approuvées depuis, §10.8 à §10.15).

### 10.8 D-08 — Règles d'arrondi financier : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option D — calculs exacts, conservation de la précision intermédiaire et arrondi bancaire Half Even au résultat final**.
- **Principes approuvés** :
  1. Les montants financiers sont représentés par des **entiers en unités mineures**, conformément à D-04.
  2. **Aucun calcul financier** ne repose sur des **nombres flottants** imprécis.
  3. Les **calculs intermédiaires conservent leur précision**.
  4. L'arrondi **Half Even** (arrondi bancaire) est appliqué **au résultat final**, lorsqu'il doit être ramené à l'unité mineure de la devise.
  5. Le **nombre de décimales dépend de la devise**, conformément à ISO 4217.
  6. On ne suppose **pas** que toutes les devises ont deux décimales.
- **Définition de Half Even** : un résultat est ramené à l'unité mineure la plus proche ; lorsqu'il tombe exactement à mi-chemin entre deux unités, on retient celle qui est **paire**. Exemples : 2,5 → 2 ; 1,5 → 2 ; 3,5 → 4. Cette règle évite le biais systématique vers le haut de l'arrondi « demi vers le haut ».
- **Justification** : un coût normalisé n'est pas toujours un nombre entier d'unités mineures (par exemple un abonnement hebdomadaire ramené au mois). Conserver la valeur exacte jusqu'au bout puis arrondir une seule fois évite l'accumulation d'erreurs ; Half Even répartit équitablement les cas de mi-chemin.
- **Cohérence avec les décisions approuvées** :
  - **D-01** : toutes les règles de calcul et d'arrondi sont des fonctions pures de la couche `domain/`, testées en premier.
  - **D-02** : les montants stockés restent des entiers `amountMinor` ; **ni les montants stockés ni le modèle de données ne changent**. Les valeurs dérivées (coûts normalisés, totaux) ne sont pas stockées.
  - **D-03** : les valeurs arrondies sont calculées, jamais copiées dans un store d'interface.
  - **D-04** : chaque devise est arrondie à sa propre unité mineure (XOF = 0 décimale, EUR = 2, etc.) ; aucun total n'additionne deux devises ; un montant converti (conversion manuelle, P2, hors MVP) est une estimation arrondie dans la devise de référence selon la même règle.
  - **D-05** : la langue change la présentation (séparateurs, symbole), jamais la valeur arrondie.
  - **D-06 / D-07** : aucun effet.
- **Exemples de contrôle** (calculés avec les règles de [REQUIREMENTS.md §3.1](../product/REQUIREMENTS.md#31-normalisation) ; proposés comme cas de test, à confirmer en phase 3) :

| Abonnement | Annuel exact | Mensuel exact | Mensuel après Half Even |
|---|---|---|---|
| 5 000 XOF / mois | 60 000 | 5 000 | 5 000 XOF |
| 30 000 XOF / an | 30 000 | 2 500 | 2 500 XOF |
| 1 000 XOF / semaine | 52 000 | 4 333,33… | 4 333 XOF |
| 30 XOF / an | 30 | 2,5 | 2 XOF (mi-chemin → pair) |
| 18 XOF / an | 18 | 1,5 | 2 XOF (mi-chemin → pair) |
| 29,99 EUR / 3 mois (2 999 centimes) | 119,96 EUR | 9,9966… EUR | 10,00 EUR |

  L'exemple de référence de REQUIREMENTS §3.1 (9 500 XOF par mois, 114 000 XOF par an) ne fait intervenir aucun arrondi : il reste valable.
- **Calcul des totaux par devise** (approuvé par le Product Owner le 2026-12-21, option A ; arbitre le point technique 1) :
  1. Les **valeurs exactes** des abonnements concernés sont additionnées, en conservant toute la précision intermédiaire nécessaire.
  2. Le résultat final est **arrondi une seule fois** à l'unité mineure de la devise, selon la règle Half Even (principe 4).
  3. Les montants individuels peuvent être arrondis pour leur affichage, mais ces **montants affichés ne sont jamais réutilisés** pour calculer le total.
  4. Une légère **différence entre la somme des montants individuels affichés et le total affiché** est donc possible et acceptable. Exemple : trois abonnements à 1 000 XOF par semaine affichent chacun 4 333 XOF par mois, et le total mensuel affiché est 13 000 XOF.
- **Représentation des valeurs intermédiaires** (approuvé par le Product Owner le 2026-12-21, option A ; arbitre le point technique 2) :
  - Les valeurs intermédiaires des calculs financiers sont des **fractions exactes en `BigInt`** : un **numérateur entier** et un **dénominateur entier non nul**.
  - **Aucune conversion en nombre flottant JavaScript (`Number`)** n'a lieu pendant les calculs financiers.
  - Les opérations arithmétiques **conservent leur exactitude** ; la **division ne provoque aucune troncature prématurée** (elle produit une nouvelle fraction).
  - Les fractions **peuvent être simplifiées** pour limiter la croissance des numérateurs et dénominateurs.
  - La règle Half Even reste appliquée **uniquement au résultat final** (principe 4 et calcul des totaux par devise ci-dessus).
  - **Implications techniques** :
    - `BigInt` est un type natif de JavaScript : cette décision n'ajoute **aucune bibliothèque**.
    - `BigInt` et `Number` ne se mélangent pas dans une même opération : les montants entiers en unités mineures (`amountMinor`) sont convertis explicitement en `BigInt` à l'entrée des calculs de la couche `domain/` (D-01). Le modèle de données et les montants stockés ne changent pas (D-02).
    - L'arrondi final Half Even s'applique à la fraction exacte, sans passage par `Number`.
    - Les fractions sont des valeurs dérivées : elles ne sont **pas stockées** (D-02) ni placées dans un store d'interface (D-03).
    - La conversion du résultat final arrondi pour l'affichage relève du point technique 4 (formatage), arbitré le 2026-12-21 (voir ci-dessous).
- **Source du nombre de décimales par devise** (approuvé par le Product Owner le 2026-12-21, option A ; arbitre le point technique 3) :
  - La source du nombre de décimales par devise est une **table ISO 4217 embarquée dans EasyPay**.
  - Cette table est la **référence utilisée par le domaine** pour déterminer le nombre de décimales associé à chaque devise (principe 5). `Intl.NumberFormat` n'est pas utilisé comme source de ce nombre.
  - Cohérence : les montants restent stockés en unités mineures entières (principe 1, D-02) ; la table indique l'unité mineure à laquelle le résultat final est arrondi selon Half Even (principe 4), les calculs intermédiaires restant des fractions exactes `BigInt` (point 2) ; le formatage relève du point 4, arbitré le 2026-12-21 (voir ci-dessous).
  - Le contenu de la table (point 7) et sa mise à jour (point 8) sont arbitrés le 2026-12-23 (voir ci-dessous).
- **Formatage des montants** (approuvé par le Product Owner le 2026-12-21, option A ; arbitre le point technique 4) : le domaine fournit à l'interface un montant **déjà arrondi en unités mineures entières**.
  1. Le domaine effectue les calculs financiers avec les fractions exactes `BigInt` (point 2).
  2. Il applique l'arrondi Half Even **uniquement au résultat final** (principe 4 et point 1).
  3. Il transmet à l'interface le résultat arrondi sous forme d'**entier en unités mineures** (nombre de décimales selon la table ISO 4217 embarquée, point 3).
  4. L'interface utilise `Intl.NumberFormat` **uniquement pour le formatage et la présentation**.
  5. L'interface ne réalise **aucun nouvel arrondi financier**.
- **Taux de change manuels** (approuvé par le Product Owner le 2026-12-23, option A ; arbitre le point technique 5) : cette règle concerne la conversion manuelle (FR-24), **exclue du MVP et reportée en P2** (T-200).
  1. Le taux est conservé **exactement tel qu'il est saisi**, sous forme de valeur décimale.
  2. Pour le calcul, il est converti en **fraction exacte `BigInt`** (point 2), **sans passage par `Number`**.
  3. Sont **reportés à T-200** : la précision maximale d'un taux saisi, le sens de saisie du taux et la structure des données de taux.
- **Valeurs non monétaires** (approuvé par le Product Owner le 2026-12-23, option A ; arbitre le point technique 6) : ces règles s'appliquent aux pourcentages de répartition, **s'ils sont affichés** (FR-04, FR-50), et au dessin des graphiques.
  1. Un pourcentage est calculé à partir des **montants exacts**, jamais des montants arrondis pour l'affichage, et **séparément pour chaque devise**.
  2. Il est arrondi **une seule fois**, à l'**entier**, selon Half Even. Chaque part est arrondie séparément.
  3. Une part supérieure à 0 mais inférieure à 1 % s'affiche « **< 1 %** ».
  4. Si le total est nul, **aucun pourcentage n'est affiché**.
  5. Une somme des pourcentages affichés légèrement différente de 100 % est **acceptée**. Exemple : trois catégories de même montant affichent 33 %, 33 % et 33 %, soit 99 %.
  6. `Number` est autorisé **uniquement pour dessiner** les graphiques (longueurs, angles). Ces valeurs ne servent jamais à calculer un montant ou un pourcentage affiché.
- **Contenu de la table ISO 4217 embarquée** (approuvé par le Product Owner le 2026-12-23, option A ; arbitre le point technique 7) :
  1. La table contient **toutes les monnaies ayant cours** dans la norme ISO 4217. Elle exclut les métaux précieux, les unités de compte et de fonds, les codes de test et les anciennes monnaies, c'est-à-dire celles **déjà retirées de la norme au moment de la création de la table** (précision du point 8).
  2. **À la saisie**, seules les devises de la table peuvent être choisies, sauf celles marquées comme retirées (point 8).
  3. **À l'import**, un fichier contenant un code absent de la table est **refusé en entier, sans rien modifier** ; le message indique le code concerné.
  4. **Dans les données déjà enregistrées**, un abonnement dont le code est absent de la table est **conservé et signalé**. Il est **exclu des totaux**, car son montant ne peut pas être interprété de façon fiable.
  5. Dans tous les cas, **aucun nombre de décimales n'est supposé**.
- **Mise à jour de la table ISO 4217 embarquée** (approuvé par le Product Owner le 2026-12-23, option A ; arbitre le point technique 8) :
  1. **Source** : la liste officielle publiée par l'organisme chargé de tenir la norme ISO 4217 (SIX).
  2. **Fréquence** : une vérification manuelle **par an**, plus une mise à jour dès qu'un changement utile est connu.
  3. **Procédure** : la table est modifiée dans un **commit dédié**, qui indique la date de la liste consultée, puis diffusée avec une nouvelle version de l'application.
  4. **Monnaie retirée de la norme** : elle n'est **jamais supprimée** de la table, mais **marquée comme retirée**. Elle n'est plus proposée pour un nouvel abonnement ; les abonnements existants restent lisibles, comptés dans les totaux et importables.
  5. **Changement du nombre de décimales d'une monnaie** : il n'est **jamais appliqué sans traitement prévu pour les montants déjà enregistrés**, dont la valeur serait sinon mal interprétée. Ce cas est soumis au Product Owner avant toute modification.
- **Points techniques (tous arbitrés)** :
  1. **Ce qu'est « le résultat final » pour un total** : **arbitré le 2026-12-21**, voir le calcul des totaux par devise ci-dessus (somme des valeurs exactes, arrondi Half Even une seule fois ; écart possible et accepté avec la somme des montants affichés).
  2. **Représentation des valeurs intermédiaires** : **arbitré le 2026-12-21**, voir la représentation des valeurs intermédiaires ci-dessus (fractions exactes en `BigInt`, sans bibliothèque supplémentaire).
  3. **Source du nombre de décimales par devise** : **arbitré le 2026-12-21**, voir la source du nombre de décimales par devise ci-dessus (table ISO 4217 embarquée).
  4. **Formatage** : **arbitré le 2026-12-21**, voir le formatage des montants ci-dessus (entier en unités mineures déjà arrondi par le domaine ; `Intl.NumberFormat` pour la seule présentation, sans nouvel arrondi).
  5. **Taux de change manuels (D-04 ; P2, hors MVP)** : **arbitré le 2026-12-23**, voir les taux de change manuels ci-dessus (taux conservé tel que saisi, puis fraction exacte `BigInt` ; précision maximale, sens de saisie et structure des données reportés à T-200).
  6. **Valeurs non monétaires** (pourcentages de répartition, graphiques) : **arbitré le 2026-12-23**, voir les valeurs non monétaires ci-dessus (pourcentages entiers arrondis séparément ; somme pouvant différer de 100 % ; `Number` pour le seul dessin des graphiques).
  7. **Contenu de la table ISO 4217 embarquée** (ajouté le 2026-12-21, à la suite de l'arbitrage du point 3) : **arbitré le 2026-12-23**, voir le contenu de la table ISO 4217 embarquée ci-dessus (toutes les monnaies ayant cours ; code absent refusé à la saisie et à l'import, sans décimales supposées).
  8. **Mise à jour de la table** (ajouté le 2026-12-21) : **arbitré le 2026-12-23**, voir la mise à jour de la table ISO 4217 embarquée ci-dessus (vérification manuelle annuelle ; monnaies retirées marquées, jamais supprimées).
- **Hors périmètre de cette décision** : le choix d'une bibliothèque, la modification du modèle de données et des montants stockés, et les décisions D-09 à D-15 (approuvées depuis, §10.9 à §10.15).

### 10.9 D-09 — Hébergement : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option A — Cloudflare Pages** pour héberger le MVP d'EasyPay.
- **Principes approuvés** :
  1. Hébergement d'une **application React + TypeScript + Vite (SPA)** (D-01).
  2. **Déploiement continu depuis le dépôt GitHub, sur `main`**.
  3. Distribution des ressources statiques via le **CDN Cloudflare**.
  4. **HTTPS obligatoire**.
  5. **Domaine personnalisé** pris en charge.
  6. **Offre gratuite privilégiée** pour le MVP, dans les limites de son utilisation autorisée.
  7. **Aucun backend** requis pour l'hébergement initial.
  8. Architecture permettant une **évolution ultérieure vers un backend**.
  9. Les **limites, quotas et conditions** de l'offre doivent être respectés.
- **Portée** : l'adoption de Cloudflare Pages **n'implique pas** l'adoption de Cloudflare Workers, de Pages Functions ni d'aucun autre service Cloudflare (base de données, stockage, analytics, etc.). Tout autre service ferait l'objet d'une décision distincte.
- **Justification** : l'application est un ensemble de fichiers statiques sans serveur (D-01, D-02) ; Cloudflare Pages les sert depuis un CDN en HTTPS, se branche sur le dépôt GitHub et propose une offre gratuite adaptée à un MVP.
- **Cohérence avec les décisions approuvées** :
  - **D-01 / D-02 / D-03** : seuls les fichiers produits par le build Vite sont hébergés ; les données restent dans le navigateur (IndexedDB) et ne transitent pas par l'hébergeur.
  - **D-04** : aucun appel à une API de change ; l'hébergement n'ajoute aucun appel réseau à l'exécution.
  - **D-05 / D-07 / D-08** : sans effet.
  - **D-06** : l'offre gratuite de l'hébergeur ne crée aucun Premium ; le futur backend fera l'objet de sa propre décision (§9).
  - **Workflow du projet** : le déploiement suit `main`, conformément au travail direct sur `main` ([PROJECT_RULES.md §2](../../PROJECT_RULES.md#2-processus-de-travail)). La CI GitHub Actions et les vérifications locales avant commit restent la première barrière (§3).
- **Conséquences** :
  - Le **socle (phase 4.0)** inclura la configuration du déploiement sur Cloudflare Pages (T-102). **Aucune configuration réelle n'est faite à ce stade.**
  - La **Content Security Policy** et les autres en-têtes de sécurité (§6, NFR-07) seront définis au niveau de l'hébergement Cloudflare Pages.
  - Aucun secret n'est nécessaire au fonctionnement du site ; si un identifiant de déploiement devait être utilisé, il ne serait jamais placé dans le dépôt (PROJECT_RULES §4).
- **Modalités d'application et points restants** (points 1 et 2 approuvés par le Product Owner le 2026-12-21 ; ils précisent l'application de D-09 sans la modifier) :
  1. **Mode de déploiement — APPROUVÉ le 2026-12-21 : intégration Git native de Cloudflare Pages.**
     - Cloudflare Pages sera connecté au dépôt GitHub ; la branche `main` sera la branche de production.
     - Cloudflare Pages récupérera le code, exécutera le build et déploiera automatiquement l'application.
     - La CI GitHub Actions reste en place et continue d'effectuer ses vérifications après les push sur `main` ; les vérifications locales avant commit restent obligatoires.
     - Il n'est pas prévu d'utiliser GitHub Actions pour construire l'application puis envoyer le résultat à Cloudflare Pages.
  2. **Déploiements de prévisualisation — APPROUVÉ le 2026-12-21 : désactivés.** Aucun déploiement de prévisualisation n'est prévu dans le workflow actuel ; le déploiement de production se fait depuis `main`. Ce choix pourra être réexaminé si le workflow du projet évolue.
  3. **Domaine personnalisé — reporté à T-012**, après la décision sur le nom définitif du produit (D-12). En attendant, l'adresse fournie par Cloudflare Pages peut servir.
  4. **Configuration des en-têtes de sécurité et du routage SPA** (fichiers de configuration de Cloudflare Pages, comportement des routes inconnues, mise en cache du service worker de la PWA) — **à préciser pendant T-102**, au moment de la configuration réelle.
  5. **Limites et conditions de l'offre gratuite** — **à préciser pendant T-102** : à vérifier dans la documentation officielle de Cloudflare au moment de la configuration ; aucun chiffre n'est fixé ici.
  6. **Mesure d'audience** : relève de D-14, approuvée depuis (aucun outil d'analytics au MVP, §10.14) ; l'adoption de Cloudflare Pages ne vaut pas adoption d'un outil d'analytics Cloudflare.
- **Hors périmètre de cette décision** : toute configuration réelle de Cloudflare Pages, Cloudflare Workers et les autres services Cloudflare, le choix du backend futur, et les décisions D-10 à D-15 (approuvées depuis, §10.10 à §10.15).

### 10.10 D-10 — Police de caractères : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option A — Inter auto-hébergée**.
- **Principes approuvés** :
  1. **Inter** est la **police principale** de l'application.
  2. La police est **auto-hébergée** : ses fichiers sont servis avec l'application.
  3. **Aucun chargement depuis un service tiers** (CDN de polices, Google Fonts, etc.) n'est nécessaire.
  4. La **licence SIL Open Font License 1.1** d'Inter est respectée et **conservée avec les fichiers de police**.
  5. La typographie reste **cohérente entre les thèmes clair et sombre** : même police, même échelle ([DESIGN_SYSTEM.md §2](../design/DESIGN_SYSTEM.md#2-typographie)).
  6. Les **détails d'intégration technique** sont définis lors de l'implémentation.
- **Justification** : Inter est très lisible aux petites tailles et propose des chiffres tabulaires, essentiels pour aligner les montants (DESIGN_SYSTEM §2). L'auto-hébergement évite d'envoyer des requêtes à un tiers, ce qui sert la vie privée (NFR-08) et le fonctionnement hors ligne (NFR-06).
- **Cohérence avec les décisions approuvées** :
  - **D-01 / D-09** : les fichiers de police font partie des ressources statiques produites par le build et servies par Cloudflare Pages ; aucun autre service n'est ajouté.
  - **D-05** : la police doit couvrir les caractères du français et de l'anglais (accents, symboles monétaires utilisés).
  - **D-06** : la licence SIL OFL 1.1 autorise l'usage gratuit, y compris commercial, sous ses conditions ; elle n'impose aucun coût au MVP.
  - **D-02, D-03, D-04, D-07, D-08** : sans effet.
  - **Sécurité (§6)** : une police servie depuis le même domaine reste compatible avec une Content Security Policy stricte (`default-src 'self'`).
- **Conséquences** :
  - Le dépôt contiendra, lors de l'implémentation, les fichiers de police **et** le texte de leur licence (OFL 1.1), placés ensemble.
  - Les fichiers de police devront être mis en cache par la PWA pour rester disponibles hors ligne (NFR-06).
  - **Aucune police n'est téléchargée ni ajoutée au dépôt à ce stade.**
- **Points d'implémentation (arbitrés le 2026-12-23, par délégation du Product Owner)** :
  1. **Format et variantes** : version **variable** d'Inter, en WOFF2, romaine seulement ; un seul fichier couvre les graisses 400, 500 et 600. Pas d'italique au MVP.
  2. **Sous-ensemble de caractères** : latin, latin étendu et symboles monétaires présents dans Inter. Un symbole absent s'affiche avec la police de repli.
  3. **Stratégie de chargement** : `font-display: swap`, préchargement du fichier et pile de repli `system-ui, sans-serif`, avec une police de repli ajustée pour limiter le décalage visuel.
  4. **Source des fichiers** : publication officielle du projet Inter, version figée lors de T-103 ; fichiers et licence ensemble dans `src/assets/fonts/inter/`. Les conditions de la licence sur les fichiers modifiés (sous-ensemble) sont vérifiées dans T-103.
- **Hors périmètre de cette décision** : l'échelle typographique et les graisses (déjà proposées dans DESIGN_SYSTEM §2), le ton éditorial (D-11) et les décisions D-11 à D-15 (approuvées depuis, §10.11 à §10.15).

### 10.11 D-11 — Ton rédactionnel : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option A — ton professionnel et formel (« vous »)**.
- **Principes approuvés** :
  1. **Vouvoiement systématique** dans l'interface française.
  2. Ton **professionnel, sérieux et accessible**.
  3. Formulations **claires, directes et courtoises**.
  4. **Absence de jargon technique** inutile.
  5. **Cohérence rédactionnelle** entre les versions française et anglaise.
- **Justification** : EasyPay manipule des informations financières ; un ton sérieux et courtois inspire confiance, tandis que des formulations simples, sans jargon, restent accessibles à tous les publics visés.
- **Cohérence avec les décisions approuvées** :
  - **D-05** : les deux langues suivent les mêmes principes ; l'anglais emploie « you » avec le même registre professionnel et courtois, et chaque message a le même sens dans les deux langues (pas de traduction littérale imposée).
  - **D-04 / D-08** : les montants convertis ou normalisés sont présentés comme des **estimations**, avec des mots simples.
  - **D-06** : aucun message n'incite à payer ; aucun ton promotionnel.
  - **D-01, D-02, D-03, D-07, D-09, D-10** : sans effet.
  - Les règles de microcopie existantes restent valables (verbes d'action sur les boutons, terminologie fixe) : [UI_UX_GUIDELINES.md §6](../design/UI_UX_GUIDELINES.md#6-rédaction-microcopie).
- **Exemples représentatifs** (illustratifs ; les textes définitifs seront rédigés et validés avec les maquettes, phase 3) :

| Situation | Français | Anglais |
|---|---|---|
| État vide (FR-05) | Vous n'avez encore aucun abonnement. Ajoutez votre premier abonnement pour suivre vos dépenses. | You have no subscriptions yet. Add your first subscription to track your spending. |
| Bouton principal | Ajouter l'abonnement | Add subscription |
| Erreur de champ | Saisissez un montant supérieur à zéro. | Enter an amount greater than zero. |
| Suppression annulable (FR-12) | Abonnement supprimé. — Annuler | Subscription deleted. — Undo |
| Montant estimé (cycle hebdomadaire) | Coût mensuel estimé, calculé sur 52 semaines par an. | Estimated monthly cost, based on 52 weeks per year. |
| Conversion manuelle (D-04) | Estimation calculée avec votre taux du 20 déc. 2026. Le montant facturé peut différer. | Estimate based on your rate from Dec 20, 2026. The amount charged may differ. |
| Rappel de sauvegarde (FR-65) | Vos données sont enregistrées uniquement sur cet appareil. Pensez à exporter une sauvegarde. | Your data is stored on this device only. Remember to export a backup. |
| Suppression de toutes les données (FR-62) | Cette action supprimera définitivement tous vos abonnements de cet appareil. Voulez-vous continuer ? | This will permanently delete all your subscriptions from this device. Do you want to continue? |

- **À éviter** : le tutoiement, les familiarités (« Oups ! », « Super ! »), le jargon technique (« IndexedDB », « erreur 500 », « synchronisation du store »), les formulations culpabilisantes ou alarmistes, les points d'exclamation répétés.
- **Conséquences** : les fichiers de traduction (D-05) et les maquettes (phase 3) appliquent ces principes ; la revue de chaque écran vérifie le ton dans les deux langues.
- **Points (arbitrés le 2026-12-23, par délégation du Product Owner)** :
  1. **Variante d'anglais** : **anglais américain** pour l'orthographe des textes. Les dates et nombres suivent la règle de format régional de D-05 (§10.5, point 4).
  2. **Glossaire bilingue** de base, à compléter avec les maquettes (T-021) :

| Français | Anglais |
|---|---|
| abonnement | subscription |
| renouvellement | renewal |
| prochaine échéance | next renewal |
| cycle de facturation | billing cycle |
| coût mensuel estimé | estimated monthly cost |
| actif / en pause / annulé | active / paused / canceled |
| suivi / non suivi | tracked / not tracked |

- **Hors périmètre de cette décision** : le nom du produit (D-12) et les décisions D-12 à D-15 (approuvées depuis, §10.12 à §10.15).

### 10.12 D-12 — Nom du produit : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option B — abandonner « EasyPay » comme nom définitif et rechercher une nouvelle identité**.
- **Principes approuvés** :
  1. **« EasyPay » est un nom de travail provisoire.**
  2. Il **ne sera pas retenu comme identité publique définitive**.
  3. Le produit reste un **gestionnaire personnel de suivi des abonnements**, et **non un service de paiement** ([PRODUCT_VISION.md §4](../product/PRODUCT_VISION.md#4-positionnement)).
  4. La nouvelle identité devra respecter les critères suivants : **distinction** (se démarquer des noms existants), **prononciation internationale** (au moins en français et en anglais, D-05), **mémorisation** et **cohérence avec le produit**.
  5. La **vérification des marques et des noms de domaine** est nécessaire **avant toute adoption publique**.
  6. Le **nouveau nom sera choisi ultérieurement par le Product Owner**.
- **Justification** : « EasyPay » évoque un service de paiement, ce que le produit n'est pas, et le nom est déjà utilisé par plusieurs sociétés de paiement, d'où un risque de confusion et de conflit de marque.
- **Ce qui ne change pas** :
  - Le nom du **dépôt GitHub** (`BriceT05/EasyPay`), les **identifiants techniques** et les **noms de fichiers** restent inchangés à ce stade.
  - Les documents continuent d'employer « EasyPay » comme **nom de travail** jusqu'au choix du nouveau nom.
  - **Aucun nouveau nom n'est proposé ni retenu** par cette décision.
- **Cohérence avec les décisions approuvées** :
  - **D-05 / D-11** : les textes d'interface centralisés dans les fichiers de traduction faciliteront le remplacement du nom ; le nouveau nom devra convenir en français et en anglais.
  - **D-06** : aucun effet sur le modèle économique.
  - **D-09** : le domaine personnalisé de Cloudflare Pages dépend du nouveau nom (§10.9, point 3).
  - **D-01 à D-04, D-07, D-08, D-10** : sans effet.
- **Conséquences** :
  - Aucun lancement public sous le nom « EasyPay » ; la tâche T-012 couvre la recherche d'identité et les vérifications avant adoption.
  - Aucun domaine ni aucune marque n'est réservé à ce stade.
- **Points (arbitrés le 2026-12-23, par délégation du Product Owner)** ; le choix du nom lui-même reste au Product Owner (principe 6) :
  1. **Calendrier** : nom choisi et vérifié au plus tard **avant la phase 4.6** (manifeste PWA définitif et MVP public), si possible avant la validation des maquettes. Son absence ne bloque ni la phase 3 ni les phases 4.0 à 4.5.
  2. **Textes visibles contenant le nom** : le nom passe par **une seule entrée des fichiers de traduction**, reprise partout, y compris dans le titre de l'application et le manifeste PWA.
  3. **Identifiants techniques neutres** : base IndexedDB, clés `localStorage`, format et nom des fichiers d'export ne contiennent pas le nom commercial (par exemple `subscription-tracker`). Un changement de nom n'impose ainsi aucune migration.
  4. **Renommage du dépôt** : pas avant le choix du nom ; recommandé à ce moment-là, sur action du PO, avec vérification de la connexion à Cloudflare Pages.
  5. **Périmètre de la vérification** : première recherche dans la base mondiale des marques de l'OMPI, puis INPI, EUIPO, OAPI et USPTO ; domaines `.com` et `.app` ; noms de compte sur les principaux réseaux sociaux. Cette recherche ne remplace pas un avis juridique avant un dépôt de marque.
- **Hors périmètre de cette décision** : le choix du nouveau nom, la licence du dépôt (D-13) et les décisions D-13 à D-15 (approuvées depuis, §10.13 à §10.15).

### 10.13 D-13 — Licence du dépôt : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option D — aucune licence pour le moment**.
- **Règles approuvées** :
  1. Le dépôt GitHub **peut rester public**.
  2. **Aucun fichier de licence open source** n'est ajouté au dépôt.
  3. La publication du code **ne constitue pas une autorisation générale** de réutilisation, de modification ou de redistribution.
  4. **Tous les droits restent réservés au titulaire des droits d'auteur**, sous réserve des droits prévus par la loi et des licences des dépendances.
  5. Les **dépendances conservent leurs propres licences**.
  6. Une licence pourra être envisagée **ultérieurement**, après **décision explicite du Product Owner**.
- **Justification** : le modèle économique et l'identité du produit ne sont pas encore fixés (D-06, D-12). Ne choisir aucune licence pour l'instant laisse toutes les options ouvertes, alors qu'une licence open source accordée ne pourrait pas être retirée pour les versions déjà publiées.
- **Portée et limites** :
  - Cette décision concerne **uniquement le droit d'auteur sur le contenu du dépôt** (code et documentation).
  - Elle **ne protège ni la marque, ni le nom commercial, ni les idées** du produit. Le nom fait l'objet de D-12 et de la tâche T-012.
  - Un dépôt public reste **lisible et copiable techniquement** par tous ; l'absence de licence n'empêche pas l'accès au code, elle n'en autorise simplement pas la réutilisation.
  - Les conditions d'utilisation de GitHub s'appliquent au dépôt public (par exemple, la possibilité pour d'autres utilisateurs de consulter le dépôt et d'en créer une copie sur GitHub).
- **Cohérence avec les décisions approuvées** :
  - **D-10** : la licence SIL OFL 1.1 d'Inter s'applique aux fichiers de police et sera conservée avec eux ; elle ne s'étend pas au reste du dépôt.
  - **D-01, D-02, D-03** : les bibliothèques retenues (React, Vite, Dexie, Zustand, etc.) gardent leurs licences ; leur compatibilité est vérifiée à chaque ajout de dépendance ([PROJECT_RULES.md §6](../../PROJECT_RULES.md#6-règles-de-code)).
  - **D-06 / D-12** : sans incidence immédiate ; une licence future devra rester compatible avec le modèle économique et le nom retenus.
  - **D-04, D-05, D-07, D-08, D-09, D-11** : sans effet.
- **Conséquences** :
  - Aucun fichier `LICENSE` n'est créé.
  - Le README indique que le dépôt n'a pas de licence et que tous les droits sont réservés.
  - Les contributions externes ne sont pas prévues ; leur accueil éventuel demanderait une décision du PO.
- **Points restants** :
  1. **Identification du titulaire des droits** (personne ou structure) dans le README ou une mention de droits d'auteur : **à préciser par le PO** ; c'est une information juridique que lui seul peut donner. En attendant, la formule « titulaire des droits d'auteur » est conservée.
  2. **Licences des dépendances** (décidé le 2026-12-23, par délégation du Product Owner) : un fichier de notices tierces est généré au build, livré avec l'application et accessible depuis « À propos ». À mettre en place au plus tard en phase 4.6.
- **Hors périmètre de cette décision** : la protection de la marque et du nom (D-12, T-012), la mesure d'audience (D-14) et le gestionnaire de paquets (D-15).

### 10.14 D-14 — Analytics : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option A — aucun outil d'analytics au MVP**.
- **Règles approuvées** :
  1. **Aucun outil d'analytics externe** dans le MVP.
  2. **Aucun suivi des visiteurs** à des fins statistiques.
  3. **Aucune collecte de données comportementales** par un prestataire tiers.
  4. **Aucun Google Analytics, Plausible, Umami** ni outil équivalent au lancement.
  5. Les données relatives aux abonnements **restent dans le stockage local** défini par D-02 (IndexedDB).
  6. Toute **intégration future** d'un outil d'analytics nécessitera une **nouvelle décision explicite du Product Owner**.
- **Justification** : préserver la confidentialité des utilisateurs, limiter les dépendances et respecter l'approche local-first du produit.
- **Portée** :
  - La décision concerne les **analytics et le suivi statistique**.
  - Elle **n'interdit pas** les journaux techniques **locaux** nécessaires au fonctionnement ou au diagnostic de l'application (par exemple, des messages d'erreur dans la console du navigateur pendant le développement), tant qu'ils ne sont envoyés à aucun tiers.
  - L'envoi de rapports d'erreurs vers un service externe (outil de suivi d'erreurs) n'est pas couvert par cette décision et demanderait lui aussi une décision du PO.
- **Cohérence avec les décisions approuvées** :
  - **D-02** : les données d'abonnement restent dans IndexedDB, sur l'appareil.
  - **D-06** : sans backend ni analytics, le MVP gratuit ne collecte aucune donnée d'usage.
  - **D-09** : l'adoption de Cloudflare Pages n'entraîne l'activation d'aucun outil d'analytics de Cloudflare.
  - **D-04** : aucun appel réseau supplémentaire, comme pour les taux de change.
  - **D-01, D-03, D-05, D-07, D-08, D-10 à D-13** : sans effet.
  - **Exigences** : conforme à NFR-08 (aucune donnée d'abonnement envoyée à un serveur) et compatible avec une Content Security Policy stricte (§6).
- **Conséquences** :
  - Aucune bibliothèque ni aucun script d'analytics n'est ajouté au projet.
  - Les indicateurs de succès de [PRODUCT_VISION.md §7](../product/PRODUCT_VISION.md#7-indicateurs-de-succès-proposition) (activation, rétention) **ne sont pas mesurables automatiquement au MVP** ; seuls les retours qualitatifs volontaires restent possibles.
  - Aucun bandeau de consentement aux cookies n'est nécessaire pour des analytics.
- **Points (arbitrés le 2026-12-23, par délégation du Product Owner)** :
  1. **Canal de retours utilisateurs** (T-025) : un lien « Donner votre avis » dans « À propos », vers les **tickets (issues) du dépôt GitHub**, sans formulaire tiers ni adresse e-mail publiée.
     - Un texte avertit que ces messages sont **publics** et demande de ne pas y mettre d'informations personnelles ou financières.
     - Limite connue : un compte GitHub est nécessaire. Les entretiens (T-014) complètent ce canal, et une adresse dédiée pourra être ajoutée avec le futur domaine (T-012).
  2. **Réglages de l'hébergeur** : la vérification qu'aucun outil d'analytics n'est activé fait partie de T-102.
  3. **Mention de confidentialité** (T-026) : une phrase courte à la première visite et une section « Confidentialité » dans les paramètres, en français et en anglais. Elle indique :
     - que les données d'abonnement restent sur l'appareil et ne sont pas envoyées à un serveur ;
     - l'absence de compte, d'analytics et de suivi ;
     - que l'hébergeur (Cloudflare) traite les données techniques de connexion nécessaires à l'envoi des pages, comme l'adresse IP ;
     - que vider les données du navigateur efface les abonnements, d'où l'intérêt de la sauvegarde.

     Les textes définitifs sont rédigés avec les maquettes (T-021) et relus avant le lancement public.
- **Hors périmètre de cette décision** : le suivi d'erreurs externe, le gestionnaire de paquets (D-15) et tout futur backend.

### 10.15 D-15 — Gestionnaire de paquets : APPROUVÉE

- **Statut** : APPROUVÉE officiellement par le Product Owner le 2026-12-20.
- **Choix** : **option B — pnpm**.
- **Règles approuvées** :
  1. **pnpm** est le **gestionnaire de paquets officiel** du projet.
  2. Le fichier **`pnpm-lock.yaml` sera versionné** dans Git.
  3. Les **installations de dépendances** devront utiliser pnpm.
  4. **npm et Yarn ne seront pas utilisés** comme gestionnaires de paquets du projet.
  5. Les scripts de **développement, de test, de vérification et de build** seront exécutés avec pnpm.
  6. Les **versions de Node.js et de pnpm** devront être **définies et documentées avant le démarrage du développement**.
- **Justification** : pnpm offre une gestion stricte des dépendances (un paquet ne peut utiliser que les dépendances qu'il déclare), de bonnes performances d'installation et une utilisation optimisée de l'espace disque.
- **Versions** : **aucune version de Node.js ni de pnpm n'est fixée par cette décision.** Leur choix précis sera fait avant l'initialisation technique du projet (phase 4.0, T-100) et soumis au PO.
- **Cohérence avec les décisions approuvées** :
  - **D-01** : React, TypeScript et Vite s'installent et s'exécutent avec pnpm.
  - **D-09** : le build déployé sur Cloudflare Pages utilise pnpm et le fichier `pnpm-lock.yaml` ; il est réalisé par Cloudflare Pages via l'intégration Git native approuvée le 2026-12-21 (§10.9, point 1). La configuration précise de la commande de build et de la version de pnpm sera effectuée dans T-102 et T-100, selon leurs périmètres respectifs.
  - **D-13** : chaque dépendance installée avec pnpm conserve sa propre licence ; la justification exigée pour toute nouvelle dépendance reste obligatoire ([PROJECT_RULES.md §6](../../PROJECT_RULES.md#6-règles-de-code)).
  - **D-14** : aucune bibliothèque d'analytics n'est installée.
  - **D-02 à D-08, D-10 à D-12** : sans effet.
- **Conséquences** :
  - La CI GitHub Actions (§3) et les vérifications locales avant commit utiliseront pnpm.
  - Le contrôle des vulnérabilités des dépendances (§6) se fera avec l'outil d'audit de pnpm.
  - **Aucun `package.json`, aucun `pnpm-lock.yaml`, aucune installation ni configuration de Node.js ou de pnpm n'est faite à ce stade.**
- **Points techniques (arbitrés le 2026-12-23, par délégation du Product Owner)** :
  1. **Versions** : **Node.js 26** (LTS depuis le 2026-10-28, maintenue jusqu'au 2029-04-30) et **pnpm 12**. La version exacte est fixée lors de T-100 dans le champ `packageManager` de `package.json` pour pnpm et dans un fichier `.node-version` pour Node.js. La prise en charge de ces versions par Cloudflare Pages est vérifiée dans T-102.
  2. **Usage accidentel de npm ou Yarn** : contrôle déclaré dans `package.json` (`devEngines`), sans dépendance, et refus en CI des fichiers `package-lock.json` et `yarn.lock`. Le comportement réel est vérifié lors de T-100.
  3. **Mention `npm audit` du §6** : corrigée le 2026-12-20 lors de la mise en cohérence finale ; le §6 mentionne désormais `pnpm audit`.
- **Hors périmètre de cette décision** : l'initialisation technique du projet (phase 4.0), le choix des versions et toute nouvelle dépendance.

## 11. Risques techniques

| Risque | Impact | Probabilité | Atténuation |
|---|---|---|---|
| Erreurs de calcul (flottants, fins de mois, fuseaux) | Élevé (perte de confiance) | Moyenne | Entiers, dates civiles, tests exhaustifs du domaine écrits en premier. |
| Perte des données locales | Élevé | Moyenne | `storage.persist()`, rappel d'export, message clair, installation PWA encouragée. |
| Attente d'utilisateurs de rappels « comme une vraie app » | Moyen | Élevée | Export .ics mis en avant, limites expliquées dans l'interface. |
| Interface générique (composants au style par défaut) | Moyen | Élevée | Tokens propres, maquettes validées avant code, revue design. |
| Migrations de schéma cassantes | Élevé | Faible | Versionnement Dexie, tests de migration, export avant migration majeure. |
| Poids du bundle | Moyen | Moyenne | Lazy loading, budget en CI. |
| Monétisation impossible en local-first | Élevé (business) | Certaine | Assumé : Premium lié au backend. |
| Changement de nom tardif (« EasyPay » nom de travail, D-12) | Moyen (textes, manifeste PWA, domaine, identifiants) | Certaine avant le lancement public | Nouvelle identité recherchée avant le lancement public (T-012) ; textes d'interface centralisés (NFR-12), ce qui limite les remplacements. |
| Coût de deux langues dès le MVP (D-05) | Moyen (conception, recette, longueur des textes) | Élevée | Traductions centralisées (NFR-12) ; contrôle des textes français et anglais dans la Definition of Done ; maquettes et recette dans les deux langues (§10.5). |
| Absence de signal utilisateur (aucun analytics, D-14) | Moyen (priorisation de la phase 5) | Élevée | Retours par les tickets du dépôt GitHub (T-025, §10.14) ; entretiens utilisateurs (T-014). |
