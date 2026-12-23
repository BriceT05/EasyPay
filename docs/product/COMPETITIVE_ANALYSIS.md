# Analyse concurrentielle courte — EasyPay

> Statut : **Proposition — à relire par le chef de projet et le Product Owner** (T-013)
> Pages consultées le 2026-12-23
> Documents liés : [PRODUCT_VISION.md](PRODUCT_VISION.md) · [REQUIREMENTS.md](REQUIREMENTS.md)

**Méthode** : lecture des pages publiques des éditeurs, sans installer ni essayer les produits. « Non indiqué » signifie que la page lue n'en parle pas, **pas** que la fonction n'existe pas. Les comparatifs publiés par des concurrents ne sont pas utilisés comme source. Les prix changent souvent.

## 1. Cinq produits

| | Rocket Money | Bobby | TrackMySubs | Wallos | ReSubs |
|---|---|---|---|---|---|
| **Type** | Application de budget reliée aux comptes | Suivi sur iPhone | Service web, orienté aussi vers les entreprises | Logiciel libre à héberger soi-même | Application mobile |
| **Plateformes indiquées** | iPhone, Mac | iPhone, Mac | Application web ; Mac, Windows, iOS, Android | Web sur son propre serveur ; Android | iOS, Android |
| **Prix** | Gratuit ; options de 2,99 à 9,99 $ sur l'App Store | Gratuit ; achats de 0,99 à 2,99 $, dont un pour lever la limite d'abonnements | Gratuit jusqu'à 10 abonnements ; 10 $ par mois ou 99,99 $ par an au-delà | Licence libre GPLv3 | Téléchargement gratuit ; tarifs non lus |
| **Lien bancaire** | Oui | Non indiqué | Non indiqué | Non indiqué | Non indiqué |
| **Lieu des données** | Non indiqué (chiffrement annoncé) | Synchronisation iCloud | Non indiqué | Serveur de l'utilisateur, ou appareil sur Android | Non indiqué |
| **Plusieurs devises** | Non indiqué | Oui, taux mis à jour chaque jour | Non indiqué | Oui, conversion avec une clé d'un service de taux | Oui, conversion |
| **Calendrier** | Non indiqué | Non indiqué | Oui, sur 12 mois | Oui | Oui |
| **Export vers un agenda (`.ics`)** | Non indiqué | Non indiqué | Non indiqué | Non indiqué | Non indiqué |
| **Rappels** | Alertes de solde et de budget | Notifications avant l'échéance | E-mail | E-mail, Telegram, Discord et autres | Avant l'échéance et la fin d'essai |
| **Français** | Non (anglais seul sur l'App Store) | Oui | Non indiqué | Plusieurs langues, liste non indiquée | Site en français |

Sources : [Rocket Money](https://www.rocketmoney.com/), [gestion des abonnements](https://www.rocketmoney.com/feature/manage-subscriptions) et [App Store](https://apps.apple.com/us/app/rocket-money-bills-budgets/id1130616675) ; [Bobby, App Store](https://apps.apple.com/us/app/bobby-track-subscriptions/id1059152023) ; [TrackMySubs](https://trackmysubs.com/) et [tarifs](https://trackmysubs.com/pricing) ; [Wallos, README](https://raw.githubusercontent.com/ellite/Wallos/main/README.md) ; [ReSubs](https://resubs.app/fr).

## 2. Ce que cela change pour EasyPay

| Différence envisagée ([PRODUCT_VISION.md §4](PRODUCT_VISION.md#4-positionnement)) | Constat |
|---|---|
| Confidentialité par défaut | **Point fort plausible, pas une exclusivité.** Wallos garde aussi les données chez l'utilisateur, mais demande d'héberger un serveur ou d'utiliser Android. EasyPay s'ouvre dans un navigateur, sans compte ni installation. |
| Plusieurs devises | **Ce n'est pas une différence en soi.** Trois produits sur cinq l'annoncent, avec conversion ; EasyPay ne convertit pas au MVP. Des totaux exacts et séparés, avec les devises sans décimales, restent à mettre en avant, mais leur traitement chez les concurrents n'a pas été testé. |
| Qualité d'exécution | **Non évaluée** : il faudrait essayer les produits. |

**Autres constats**

- **Gratuité sans limite** : deux produits limitent le nombre d'abonnements gratuits. Le MVP d'EasyPay n'en a aucune (D-06).
- **Export vers l'agenda** : aucune des pages lues ne le mentionne. Il mérite d'être visible, car il compense la faiblesse suivante.
- **Faiblesse d'EasyPay** : quatre produits annoncent des rappels de paiement. EasyPay ne peut pas prévenir quand il est fermé. Il faut le dire clairement, comme prévu (FR-40.4).
- **Fin d'essai gratuit** : ReSubs la signale. EasyPay n'a pas cette fonction ; c'est une piste pour après le MVP, sans décision.

**Conclusion proposée** : aucun changement du périmètre du MVP. Le positionnement le plus défendable est l'ensemble « gratuit, sans compte, dans le navigateur, données sur l'appareil », plutôt que les devises seules.

## 3. Limites

- Analyse faite **après** la validation des maquettes, alors que T-013 la prévoyait avant.
- Aucun produit essayé, aucun avis d'utilisateur analysé. Les tableurs personnels, concurrents fréquents, n'ont pas été étudiés ; les entretiens (T-014) sont le bon moyen de le faire.
- La page de Subby n'a pas pu être ouverte ; ReSubs a été retenu à sa place.
- Les réponses de la FAQ de ReSubs (compte, export, tarifs) n'ont pas pu être lues.
