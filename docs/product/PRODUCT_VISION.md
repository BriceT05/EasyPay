# Vision produit — EasyPay

> Statut : **Validé par le Product Owner le 2026-12-23 (clôture de la phase 2, T-010)**
> Dernière mise à jour : 2026-12-23
> Documents liés : [REQUIREMENTS.md](REQUIREMENTS.md) · [ROADMAP.md](ROADMAP.md) · [ARCHITECTURE.md](../technical/ARCHITECTURE.md)

## 1. Problème

Une personne qui cumule plusieurs services payants (streaming, musique, logiciels, stockage cloud, outils professionnels) :

- oublie les dates de renouvellement et se fait prélever pour un service qu'elle n'utilise plus ;
- ne sait pas combien ses abonnements lui coûtent réellement par mois et par an, surtout quand les fréquences (mensuelle, annuelle, hebdomadaire) et les devises diffèrent ;
- n'a pas de vue d'ensemble pour décider quoi garder, mettre en pause ou résilier.

## 2. Vision

Permettre à chacun de **reprendre le contrôle de ses dépenses récurrentes** grâce à un outil simple, fiable et respectueux de la vie privée.

## 3. Proposition de valeur

| Pour l'utilisateur | Ce qu'EasyPay apporte |
|---|---|
| « Combien je dépense vraiment ? » | Totaux mensuels et annuels normalisés, quelle que soit la fréquence de facturation. |
| « Qu'est-ce qui arrive bientôt ? » | Liste et calendrier des prochains renouvellements. |
| « Où part mon argent ? » | Répartition par catégorie et classement des abonnements les plus coûteux. |
| « Je ne veux pas donner mes données bancaires. » | Saisie manuelle, données stockées sur l'appareil, aucun accès bancaire. |

## 4. Positionnement

> **Nom du produit** : « EasyPay » est un **nom de travail provisoire**. Il ne sera pas retenu comme identité publique définitive (décision D-12, [ARCHITECTURE.md §10.12](../technical/ARCHITECTURE.md#1012-d-12--nom-du-produit--approuvée)). Le nouveau nom sera choisi ultérieurement par le Product Owner, après vérification des marques et des domaines.

EasyPay est un **outil de suivi semi-automatique** : l'utilisateur saisit ses abonnements, l'application calcule et suit.

EasyPay **n'est pas** :

- une application bancaire ou d'agrégation de comptes ;
- un service de paiement ou de résiliation d'abonnements ;
- un outil qui détecte automatiquement les prélèvements.

L'interface et la communication ne doivent jamais laisser croire le contraire.

### Différenciation envisagée (à confirmer)

- **Confidentialité par défaut** : pas de compte obligatoire, données locales.
- **Multi-devises dès le départ**, y compris les devises sans décimales (FCFA / XOF, XAF), souvent mal gérées par les outils existants.
- **Qualité d'exécution** : interface sobre, rapide, accessible, utilisable sur mobile.

> Une [analyse concurrentielle courte](COMPETITIVE_ANALYSIS.md) de cinq produits a été réalisée le 2026-12-23, à partir de leurs pages publiques (T-013). Conclusion validée par le Product Owner le même jour : le périmètre du MVP ne change pas, et l'atout à mettre en avant est l'ensemble « gratuit, sans compte, dans le navigateur, données sur l'appareil », plutôt que les devises seules.

## 5. Public cible

Étudiants, particuliers, freelances, professionnels, familles : toute personne ayant plusieurs abonnements. Marché international.

### Personas de travail (hypothèses, non validées par des entretiens)

| Persona | Contexte | Besoin principal |
|---|---|---|
| Awa, étudiante | 3–5 abonnements, budget serré, paie en FCFA | Savoir ce qui sera prélevé ce mois-ci |
| Marc, freelance | 10+ outils SaaS en USD et EUR | Vue mensuelle/annuelle multi-devises, notes par outil |
| Famille Ndiaye | Abonnements partagés (streaming, cloud) | Vision commune des dépenses (→ nécessite synchronisation, hors MVP) |

## 6. Modèle économique

**Décision D-06 (approuvée le 2026-12-20)** : le **MVP est entièrement gratuit**, sans paiement ni Premium actif, et sans limitation artificielle. Un modèle Premium est **anticipé** et sera développé avec le futur backend, après validation de son périmètre. Détail : [ARCHITECTURE.md §10.6](../technical/ARCHITECTURE.md#106-d-06--modèle-économique-premium--approuvée).

Le périmètre du Premium et les tarifs ne sont **pas définis**.

**Point d'attention technique majeur** : une offre Premium payante **ne peut pas être protégée de manière fiable sans backend**. Toute vérification côté client peut être contournée. C'est la raison pour laquelle la monétisation est conçue avec l'arrivée d'un backend (voir [ARCHITECTURE.md §8](../technical/ARCHITECTURE.md#8-limites-dune-architecture-sans-backend)).

## 7. Indicateurs de succès (proposition)

**Décision D-14 (approuvée le 2026-12-20)** : aucun outil d'analytics au MVP ([ARCHITECTURE.md §10.14](../technical/ARCHITECTURE.md#1014-d-14--analytics--approuvée)). Les indicateurs d'activation et de rétention ne sont donc **pas mesurables automatiquement au MVP** ; les mesurer exigerait une nouvelle décision du Product Owner. Seuls les retours qualitatifs volontaires restent possibles.

- Activation : l'utilisateur ajoute au moins 3 abonnements. Au MVP, vérifié seulement auprès de personnes volontaires (entretiens, T-014).
- Rétention : l'utilisateur revient après 7 et 30 jours. Au MVP, déclaratif, auprès des mêmes personnes.
- Utilité perçue : retours qualitatifs volontaires, par les tickets du dépôt GitHub (T-025, [ARCHITECTURE.md §10.14](../technical/ARCHITECTURE.md#1014-d-14--analytics--approuvée)), dans le respect de D-14.

## 8. Hors périmètre de la première phase

- Assistant IA (étudié plus tard).
- Connexion bancaire, détection automatique.
- Comptes utilisateurs, synchronisation, partage familial.
- Paiements Premium.
