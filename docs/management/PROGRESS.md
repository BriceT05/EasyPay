# Suivi d'avancement — EasyPay

> Mettre à jour à chaque PR fusionnée ou décision prise. Entrées les plus récentes en haut.

## État actuel

| Phase | Statut |
|---|---|
| 1 — Cadrage | 🟦 Documents rédigés et poussés sur la branche `docs/phase-1-cadrage` ; structure validée comme base de travail par le PM ; **[PR #1](https://github.com/BriceT05/EasyPay/pull/1) créée et ouverte, en attente de revue** |
| 2 — Revue et décisions | ⬜ À démarrer |
| 3 — Conception | ⬜ |
| 4 — Développement | ⬜ Non commencé (aucun code applicatif) |

## Journal

### 2026-12-17 — Phase 1 : audit et initialisation documentaire

**Audit initial**
- Dépôt `BriceT05/EasyPay` public, **entièrement vide** : aucun commit, aucune branche (`main` inexistante), aucun fichier.
- Aucun code existant, aucune contrainte héritée.

**Réalisé**
- Rédaction de **11 documents de référence** : README, PROJECT_RULES, PRODUCT_VISION, REQUIREMENTS, ROADMAP, DESIGN_SYSTEM, UI_UX_GUIDELINES, ARCHITECTURE, TASKS, PROGRESS et le modèle de PR (`.github/pull_request_template.md`).
- Ajout de **1 fichier technique** : `.gitignore` (exclut notamment les fichiers `.env` pour éviter toute fuite de secrets).
- Contrastes de la palette proposée **calculés** (formule WCAG) et reportés dans DESIGN_SYSTEM.

**Chronologie Git**
1. Tentative de création de `main` via le connecteur GitHub : refusée (403, droits en lecture seule). Aucun effet sur le dépôt.
2. Dépôt Git initialisé localement sur la branche `main`.
3. Commit `e68f1b3` sur `main` : `.gitignore` uniquement. Il était nécessaire pour créer `main`, puisque le dépôt distant n'avait aucune branche.
4. Création locale de la branche `docs/phase-1-cadrage` depuis `e68f1b3`, puis commit `7ae9adc` : les 11 documents de référence. *Le message de ce commit indique « 10 documents et le modèle de PR » : le modèle de PR fait partie des 11 documents. Le décompte correct est celui de ce fichier.*
5. Envoi des deux branches vers GitHub en une seule opération (`git push`). `main` ne contient que `.gitignore` ; tous les documents restent sur la branche de cadrage en attente de revue.
6. Commit de corrections sur `docs/phase-1-cadrage` après la revue du PM (ce journal, TASKS, REQUIREMENTS §3.1).
7. Création de la PR #1 (`docs/phase-1-cadrage` → `main`) par le Product Owner à partir du formulaire prérempli, le 2026-12-17.
8. Commit de mise à jour de ce journal et de TASKS (statut de la PR #1) après la revue du PM.

**Pull request**
- [PR #1](https://github.com/BriceT05/EasyPay/pull/1) : **créée et ouverte**, en attente de revue et de validation. Elle n'est pas fusionnée.

**Non réalisé (volontairement)**
- Aucun code, aucune dépendance installée, aucun backend, aucun paiement.

**Points en attente**
- 15 décisions (D-01 à D-15) dans [ARCHITECTURE.md §10](../technical/ARCHITECTURE.md#10-décisions-en-attente-de-validation), dont le **nom du produit** (D-12) et le **Premium** (D-06).

**Skills consultés** : `engineering:architecture` (format des décisions et compromis), `design:design-system` (structure tokens / composants / états).
