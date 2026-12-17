# Règles du projet — EasyPay

> Dernière mise à jour : 2026-12-17 · Statut : **proposition à valider**

## 1. Rôles et responsabilités

| Rôle | Personne | Responsabilités |
|---|---|---|
| Product Owner | Fabrice Diédhiou | Décide : vision, priorités finales, validation de chaque étape importante, fusion vers `main` (ou délégation explicite). |
| Chef de projet / PM | ChatGPT | Coordonne, rédige les spécifications, priorise, fait les revues techniques et fonctionnelles. |
| Développeur | Claude | Analyse, propose, documente, développe et teste **ce qui a été validé**. Signale les risques et les désaccords argumentés. |

Le développeur ne prend pas seul de décision stratégique, n'ajoute pas de fonctionnalité non demandée et ne modifie pas l'orientation du projet sans validation.

## 2. Processus de travail

1. **Pas de développement sans spécification validée** (exigence `FR-xx`/`NFR-xx` + critères d'acceptation).
2. Une tâche = une branche = une PR.
3. Chaque PR est relue (PM) puis validée (PO) avant fusion.
4. Les décisions sont tracées dans [ARCHITECTURE.md §10](docs/technical/ARCHITECTURE.md#10-décisions-en-attente-de-validation) (statut : proposée / acceptée / rejetée, date, décideur).
5. [PROGRESS.md](docs/management/PROGRESS.md) est mis à jour à chaque PR fusionnée ; [TASKS.md](docs/management/TASKS.md) à chaque changement de priorité.

## 3. Git et GitHub

- Branche principale : `main`, toujours déployable. Pas de push direct sur `main` une fois le projet initialisé (protection de branche recommandée).
- Nommage des branches : `feat/…`, `fix/…`, `docs/…`, `chore/…`, `refactor/…`, `test/…`.
- Commits au format **Conventional Commits** : `feat(subscriptions): ajout du formulaire de création`.
- Messages de commit et de PR en français ; noms de code (variables, fonctions, fichiers) en anglais.
- PR petites et ciblées ; modèle obligatoire : [.github/pull_request_template.md](.github/pull_request_template.md).
- Fusion par « squash » recommandée pour un historique lisible.

## 4. Sécurité et confidentialité

- **Jamais** de mot de passe, clé API, token, identifiant ou donnée personnelle dans le dépôt (code, docs, captures, données de test).
- Fichiers `.env*` ignorés par Git ; un `.env.example` sans valeurs réelles si nécessaire.
- Toute valeur dans le bundle front-end est publique : aucun secret côté client.
- Aucune vérification côté client n'est présentée comme un mécanisme de sécurité ou de paiement.
- Données de test fictives uniquement.

## 5. Definition of Done

Une fonctionnalité est « terminée » uniquement si :

- [ ] Elle répond à l'exigence et à ses critères d'acceptation.
- [ ] Le code est typé strictement (pas de `any` non justifié), lint et format sans erreur.
- [ ] Les tests pertinents existent et **ont été exécutés** (résultat joint à la PR).
- [ ] Les erreurs sont gérées et les entrées validées.
- [ ] Vérifiée réellement dans le navigateur en **mode clair et mode sombre**.
- [ ] Vérifiée en **responsive** (320, 768, 1440 px au minimum).
- [ ] **Accessibilité** vérifiée : clavier, focus, libellés, contrastes, audit axe sans erreur.
- [ ] Aucune régression de performance notable (taille du bundle).
- [ ] Documentation mise à jour (docs, PROGRESS.md).
- [ ] Relue et validée.

Un test non exécuté n'est jamais déclaré réussi. Un problème connu est signalé dans la PR, pas masqué.

## 6. Règles de code

- Code lisible, modulaire, composants réutilisables, pas de duplication inutile.
- Séparation stricte : le **domaine** (calculs) ne dépend ni de React ni du navigateur.
- Montants en entiers (unités mineures), dates civiles `YYYY-MM-DD`.
- Validation des données à chaque frontière (formulaire, import, stockage).
- **Nouvelle dépendance** : justification dans la PR (besoin, alternatives, poids, maintenance, licence).
- Pas de fonctionnalité développée « pour montrer que ça avance » : chaque fonctionnalité répond à un besoin documenté.
- Aucune valeur de design en dur : uniquement les tokens de [DESIGN_SYSTEM.md](docs/design/DESIGN_SYSTEM.md).

## 7. Utilisation des skills (assistants IA)

Avant toute intervention technique ou graphique, le développeur identifie les skills réellement disponibles, consulte ceux qui sont pertinents et indique dans la PR lesquels ont été utilisés. Il ne prétend jamais avoir utilisé un skill auquel il n'a pas accès.

## 8. Communication

- Les questions bloquantes sont posées explicitement, avec une recommandation argumentée.
- Un désaccord technique est exprimé avec ses raisons et une alternative ; la décision revient au PO.
