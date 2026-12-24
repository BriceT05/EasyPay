# Règles du projet — Ritmelia

> Dernière mise à jour : 2026-12-23 · Statut : **en vigueur**, validé par le Product Owner le 2026-12-23 (T-010)

## 1. Rôles et responsabilités

| Rôle | Personne | Responsabilités |
|---|---|---|
| Product Owner | Fabrice Diédhiou | Décide : vision, priorités finales, validation de chaque étape importante, dernier mot sur toutes les décisions importantes. |
| Chef de projet / PM | ChatGPT | Coordonne, rédige les spécifications, priorise, fait les revues techniques et fonctionnelles. |
| Développeur | Claude | Analyse, propose, documente, développe et teste **ce qui a été validé**. Signale les risques et les désaccords argumentés. |

Le développeur ne prend pas seul de décision stratégique, n'ajoute pas de fonctionnalité non demandée et ne modifie pas l'orientation du projet sans validation.

## 2. Processus de travail

Le travail courant se fait **directement sur la branche `main`**, sans branche ni Pull Request (workflow adopté le 2026-12-17).

1. **Pas de développement sans spécification validée** (exigence `FR-xx`/`NFR-xx` + critères d'acceptation).
2. Avant chaque tâche : récupérer la dernière version de `main` et lire la documentation concernée.
3. Réaliser **uniquement** la tâche demandée : aucun changement hors du périmètre.
4. **Aucun changement architectural ou produit majeur sans validation du Product Owner.** Les décisions sont tracées dans [ARCHITECTURE.md §10](docs/technical/ARCHITECTURE.md#10-registre-des-décisions-techniques) (statut, date, décideur).
5. Lancer les **tests et vérifications appropriés avant chaque commit**, et vérifier précisément les fichiers modifiés.
6. **Aucun push si une vérification échoue** : corriger d'abord, ou s'arrêter et signaler le blocage.
7. **Une tâche terminée = un commit** au format Conventional Commits, poussé sur `main`.
8. Mettre à jour [PROGRESS.md](docs/management/PROGRESS.md) et [TASKS.md](docs/management/TASKS.md) lorsque la tâche change l'avancement, une priorité ou une décision.
9. Fournir un **compte rendu** : travail effectué, fichiers créés ou modifiés, tests exécutés et résultats, identifiant du commit, problèmes rencontrés, prochaine tâche recommandée.
10. **Revue** : le chef de projet relit chaque commit à partir du compte rendu ; le Product Owner valide les étapes importantes. Une correction demandée fait l'objet d'un nouveau commit.

## 3. Git et GitHub

- Branche de travail : `main`. Elle doit rester cohérente à chaque commit (et, une fois le code présent, compilable et testée).
- Commits au format **Conventional Commits** : `feat(subscriptions): ajout du formulaire de création`.
- Messages de commit en français ; noms de code (variables, fonctions, fichiers) en anglais.
- **Pas de réécriture de l'historique** : pas de `push --force`, pas de modification d'un commit déjà poussé.
- **Ne jamais contourner les protections GitHub.** Si l'écriture sur `main` est refusée, s'arrêter et expliquer le blocage.
- Branches et Pull Requests : uniquement sur demande explicite du Product Owner (cas exceptionnel). Le modèle [.github/pull_request_template.md](.github/pull_request_template.md) reste disponible pour ces cas. La phase 1 a été intégrée par les PR #1 et #2, avant l'adoption de ce workflow.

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
- [ ] Les tests pertinents existent et **ont été exécutés avant le commit** (résultat indiqué dans le compte rendu).
- [ ] Les erreurs sont gérées et les entrées validées.
- [ ] Vérifiée réellement dans le navigateur en **mode clair et mode sombre**.
- [ ] Vérifiée en **responsive** (320, 375, 768, 1024 et 1440 px, comme dans [UI_UX_GUIDELINES.md §8](docs/design/UI_UX_GUIDELINES.md#8-responsive--vérifications)).
- [ ] **Accessibilité** vérifiée : clavier, focus, libellés, contrastes, audit axe sans erreur.
- [ ] **Textes en français et en anglais** vérifiés (D-05) : tous les textes visibles existent dans les deux langues, aucune traduction manquante, aucun texte codé en dur dans les composants, terminologie cohérente ([UI_UX_GUIDELINES.md §6](docs/design/UI_UX_GUIDELINES.md#6-rédaction-microcopie)).
- [ ] Aucune régression de performance notable (taille du bundle).
- [ ] Documentation mise à jour (docs, PROGRESS.md, TASKS.md si nécessaire).
- [ ] Commit unique, au format Conventional Commits, poussé sur `main`.
- [ ] Compte rendu fourni pour la revue du chef de projet.

Un test non exécuté n'est jamais déclaré réussi. Un problème connu est signalé dans le compte rendu, pas masqué.

## 6. Règles de code

- Code lisible, modulaire, composants réutilisables, pas de duplication inutile.
- Séparation stricte : le **domaine** (calculs) ne dépend ni de React ni du navigateur.
- Montants en entiers (unités mineures), dates civiles `YYYY-MM-DD`.
- Validation des données à chaque frontière (formulaire, import, stockage).
- **Nouvelle dépendance** : justification dans le message du commit qui l'ajoute et dans le compte rendu (besoin, alternatives, poids, maintenance, licence).
- Pas de fonctionnalité développée « pour montrer que ça avance » : chaque fonctionnalité répond à un besoin documenté.
- Aucune valeur de design en dur : uniquement les tokens de [DESIGN_SYSTEM.md](docs/design/DESIGN_SYSTEM.md).

## 7. Utilisation des skills (assistants IA)

Avant toute intervention technique ou graphique, le développeur identifie les skills réellement disponibles, consulte ceux qui sont pertinents et indique dans le compte rendu lesquels ont été utilisés. Il ne prétend jamais avoir utilisé un skill auquel il n'a pas accès.

## 8. Communication

- Les questions bloquantes sont posées explicitement, avec une recommandation argumentée.
- Un désaccord technique est exprimé avec ses raisons et une alternative ; la décision revient au PO.
