# Critères d'acceptation du MVP — Ritmelia

> Statut : **Validé par le Product Owner le 2026-12-23**, règles V-1 à V-7 comprises (T-023)
> Dernière mise à jour : 2026-12-23
> Documents liés : [REQUIREMENTS.md](REQUIREMENTS.md) · [USER_FLOWS.md](../design/USER_FLOWS.md) · [maquette interactive](../design/mockups/index.html)

Ce document dit comment vérifier que chaque exigence **M** (MVP) est remplie. Il couvre les 28 exigences FR du MVP et l'historique, à conserver dès le MVP. Il ne crée aucune exigence.

- **Un critère par ligne**, vérifiable séparément. Son numéro (`FR-10.3`) sert dans les tests et les comptes rendus.
- **Les règles viennent des documents approuvés.** Celles que ce document a précisées sont regroupées au [§1](#1-règles-précisées-et-validées) et signalées par `V-x` dans les critères concernés.
- **Exigences non fonctionnelles** (NFR) : elles portent déjà leurs mesures dans [REQUIREMENTS.md §4](REQUIREMENTS.md#4-exigences-non-fonctionnelles). La [Definition of Done](../../PROJECT_RULES.md#5-definition-of-done) s'applique à chaque fonctionnalité, notamment les deux langues, les deux thèmes, le clavier et les largeurs de 320 à 1440 px.

« Actif et suivi » signifie toujours `status = active` **et** `tracked = true`.

## 1. Règles précisées et validées

| N° | Sujet | Règle | Pourquoi |
|---|---|---|---|
| **V-1** | Fusion à l'import | Un abonnement est reconnu par son **identifiant interne**, jamais par son nom. Inconnu : il est ajouté. Déjà présent : la version **modifiée le plus récemment** est gardée ; à égalité, celle de l'appareil. Les historiques sont réunis sans doublon. La fusion ne supprime rien. L'aperçu signale les abonnements de même nom mais d'identifiant différent ; ils sont ajoutés. | Deux abonnements peuvent porter le même nom (deux comptes Netflix). Les réunir d'office ferait perdre des données. |
| **V-2** | Paramètres à l'import | Les paramètres figurent dans le fichier exporté, mais l'import **ne modifie pas** ceux de l'appareil, avec « Fusionner » comme avec « Remplacer ». | L'écran validé n'annonce que le remplacement des abonnements et de leur historique. |
| **V-3** | Rappel de sauvegarde | Un bandeau apparaît sur le tableau de bord s'il existe des changements non sauvegardés **et** si le dernier export date d'au moins **30 jours** (ou, sans export, le premier abonnement). « Plus tard » le masque **7 jours**. | Rappel régulier, sans fenêtre bloquante, et jamais inutile. |
| **V-4** | Contenu du fichier `.ics` | Toutes les échéances des **12 prochains mois**, et au moins la prochaine de chaque abonnement. Une alarme par échéance, à **9 h**, selon le délai choisi dans les Paramètres (1, 3 ou 7 jours avant). | Des dates écrites une par une restent justes en fin de mois ; une règle de répétition « le 31 » sauterait les mois courts. |
| **V-5** | Application fermée pendant les 5 secondes d'annulation | La suppression, déjà confirmée, est **terminée à la prochaine ouverture**. | L'utilisateur a confirmé et n'a pas annulé. |
| **V-6** | Limites d'un fichier importé | **5 Mo** au maximum. Un fichier créé par une version plus récente de Ritmelia est refusé, avec un message qui invite à mettre l'application à jour. | Un fichier importé n'est pas fiable par nature ; 5 Mo dépassent largement 500 abonnements. |
| **V-7** | Contenu de l'historique | Une entrée par changement de **prix** (montant ou devise) ou de **statut** : ancienne valeur, nouvelle valeur, date et heure. Au MVP, l'historique est conservé et exporté, mais **aucun écran** ne l'affiche. | La maquette validée ne prévoit pas cet écran, et le graphique d'évolution est reporté (FR-53). |

## 2. Tableau de bord

### FR-01 — Compteurs

- **FR-01.1** Le total compte tous les abonnements enregistrés, suivis ou non.
- **FR-01.2** Les compteurs « actifs », « en pause » et « annulés » comptent chacun tous les abonnements de ce statut, suivis ou non ; leur somme est égale au total.
- **FR-01.3** Ne plus suivre un abonnement ne change aucun compteur ; changer son statut déplace une unité d'un compteur à l'autre.

### FR-02 — Dépenses estimées

- **FR-02.1** Avec les trois abonnements de référence (Netflix 5 000 XOF par mois, Spotify 2 000 XOF par mois, Canva 30 000 XOF par an), le tableau affiche **9 500 F CFA** par mois et **114 000 F CFA** par an.
- **FR-02.2** Seuls les abonnements actifs et suivis comptent. Mettre Spotify en pause ramène le total mensuel à 7 500 F CFA, sans recharger la page.
- **FR-02.3** Chaque devise a son propre total ; aucun total ne mélange deux devises.
- **FR-02.4** Les montants sont présentés comme « estimés », et une aide explique la convention de 52 semaines et 365 jours.
- **FR-02.5** S'il existe des abonnements mais aucun actif et suivi, un texte le dit ; aucun montant n'est affiché.

### FR-03 — Prochains renouvellements

- **FR-03.1** La liste contient au plus cinq abonnements actifs et suivis, chacun une seule fois, avec sa prochaine échéance.
- **FR-03.2** L'ordre est chronologique ; à date égale, alphabétique.
- **FR-03.3** Chaque ligne donne le nom, la date, le prix facturé dans sa devise et le délai : « aujourd'hui », « demain » ou « dans N jours ».
- **FR-03.4** Sans échéance à venir, un texte le dit.

### FR-04 — Répartition par catégorie

- **FR-04.1** La répartition porte sur les coûts mensuels des abonnements actifs et suivis d'une seule devise à la fois.
- **FR-04.2** Avec les abonnements de référence, si Netflix et Spotify étaient dans une même catégorie, elle représenterait 74 % et celle de Canva 26 %.
- **FR-04.3** Une part non nulle inférieure à 1 % s'affiche « < 1 % ». Trois parts égales affichent 33 % chacune.
- **FR-04.4** Le montant et le pourcentage sont écrits en texte, pas seulement dessinés.

### FR-05 — État vide

- **FR-05.1** Sans aucun abonnement, le tableau affiche la présentation, la mention que les données restent sur l'appareil et une seule action principale : « Ajouter un premier abonnement ».
- **FR-05.2** Cette action ouvre le formulaire. Fermer le formulaire sans enregistrer ramène à cet écran, et rien n'est enregistré.
- **FR-05.3** Après le premier enregistrement, le tableau de bord affiche les premiers totaux.
- **FR-05.4** L'écran réapparaît quand le dernier abonnement est définitivement supprimé, et après la suppression totale.

## 3. Gestion des abonnements

### FR-10 — Ajouter

- **FR-10.1** Un nom, un prix, une devise, un cycle et une date valides suffisent pour enregistrer. La catégorie vaut « Autre » par défaut ; statut et notes sont facultatifs.
- **FR-10.2** Le nouvel abonnement est actif et suivi, sauf si un autre statut est choisi.
- **FR-10.3** Aucune erreur n'apparaît avant la première tentative d'envoi. Ensuite, chaque erreur s'affiche sous son champ, le focus va au premier champ en erreur, et l'erreur disparaît dès la correction.
- **FR-10.4** Sont refusés : un nom vide ou composé d'espaces, un prix nul, négatif ou non numérique, une fréquence qui n'est pas un entier d'au moins 1, une date antérieure à aujourd'hui.
- **FR-10.5** Le nom est limité à 80 caractères, les notes à 500 et la fréquence personnalisée à trois chiffres. Les espaces au début et à la fin du nom sont retirés.
- **FR-10.6** Le prix accepte la virgule ou le point décimal. Un nombre de décimales supérieur à celui de la devise est refusé : `12,50` est refusé en XOF et accepté en EUR.
- **FR-10.7** Seules les devises de la table embarquée sont proposées, sauf celles marquées comme retirées.
- **FR-10.8** Le cycle peut être mensuel, trimestriel, annuel, hebdomadaire, ou « tous les N jours, semaines, mois ou ans ».
- **FR-10.9** Si l'enregistrement échoue, le panneau reste ouvert, la saisie est conservée et un message dit quoi faire.
- **FR-10.10** L'abonnement est toujours présent après un rechargement de la page. Un abonnement enregistré devenu illisible est conservé : la liste indique combien le sont, et rien n'est supprimé sans accord (validé par le PO le 2026-12-23).

### FR-11 — Modifier

- **FR-11.1** Le formulaire s'ouvre avec toutes les valeurs actuelles et suit les règles de saisie de FR-10.
- **FR-11.2** Après enregistrement, la liste, les totaux, les échéances et les statistiques sont à jour sans recharger la page.
- **FR-11.3** Fermer sans enregistrer ne modifie rien.
- **FR-11.4** Modifier un autre champ que la date **conserve le jour d'ancrage** : un abonnement ancré au 31, affiché au 28 février, revient au 31 mars même si son nom a changé. Choisir une nouvelle date redéfinit ce jour. Passer d'un cycle en jours ou en semaines à un cycle en mois ou en années le redéfinit aussi, à partir de la prochaine échéance affichée (validé par le PO le 2026-12-23).
- **FR-11.5** Une date passée qui n'a pas été touchée ne bloque pas l'enregistrement, par exemple pour ajouter une note à un abonnement en pause.

### Historique (REQUIREMENTS §1.1)

- **HIS.1** Changer le montant, la devise ou le statut ajoute une entrée à l'historique ; changer le nom, la catégorie ou les notes n'en ajoute aucune (V-7).
- **HIS.2** Enregistrer sans rien changer n'ajoute aucune entrée.
- **HIS.3** Les anciennes valeurs se retrouvent dans le fichier exporté (V-7).

### FR-12 — Supprimer

- **FR-12.1** La confirmation nomme l'abonnement et dit que son historique sera effacé. « Conserver » ne modifie rien.
- **FR-12.2** Après confirmation, l'abonnement disparaît aussitôt de la liste et des totaux, et « Annuler » reste disponible 5 secondes.
- **FR-12.3** « Annuler » rétablit l'abonnement à l'identique, avec son historique, ses dates et son identifiant.
- **FR-12.4** Passé ce délai, ni l'abonnement ni aucune entrée de son historique ne subsiste dans le stockage de l'appareil.
- **FR-12.5** Si l'application est fermée pendant le délai, la suppression est terminée à l'ouverture suivante (V-5).
- **FR-12.6** Le message d'annulation est annoncé aux lecteurs d'écran, et le bouton « Annuler » est accessible au clavier.

### FR-13 — Consulter le détail

- **FR-13.1** Le détail s'ouvre depuis la liste, le tableau de bord et le calendrier.
- **FR-13.2** Il affiche le nom, le prix et sa devise, le cycle, la catégorie, le statut, le suivi, les coûts mensuel et annuel estimés, la prochaine échéance et les notes s'il y en a.
- **FR-13.3** À la fermeture, le focus revient à l'élément qui l'a ouvert.

### FR-14 — Suivre ou ne plus suivre

- **FR-14.1** Désactiver le suivi retire aussitôt l'abonnement des totaux, des échéances, du calendrier, de la répartition et des statistiques, sans changer son statut.
- **FR-14.2** L'abonnement reste enregistré et accessible avec les filtres « Non suivis » et « Tous ».
- **FR-14.3** Réactiver le suivi le fait réapparaître partout, s'il est actif.

### FR-15 — Liste, recherche, filtres et tri

- **FR-15.1** À l'ouverture, la liste affiche les abonnements suivis, quel que soit leur statut.
- **FR-15.2** La recherche porte sur une partie du nom, sans tenir compte des majuscules.
- **FR-15.3** La recherche et les filtres de suivi, de statut et de catégorie se combinent.
- **FR-15.4** Le tri se fait par date, nom ou montant. Par montant, les abonnements sont **groupés par devise**, puis classés du plus cher au moins cher en coût mensuel ; aucune comparaison n'est faite entre devises.
- **FR-15.5** Si rien ne correspond, un texte le dit. Il est différent de celui affiché quand aucun abonnement n'existe.

## 4. Calculs

### FR-20 — Coûts mensuel et annuel

Les valeurs suivantes doivent être obtenues exactement :

| Prix et cycle | Mensuel | Annuel | Ce que le cas vérifie |
|---|---|---|---|
| 5 000 XOF par mois | 5 000 | 60 000 | Cas simple |
| 30 000 XOF par an | 2 500 | 30 000 | Division par 12 |
| 1 000 XOF par semaine | 4 333 | 52 000 | Arrondi vers le bas |
| 10 000 XOF tous les 6 mois | 1 667 | 20 000 | Arrondi vers le haut |
| 30 XOF par an | 2 | 30 | Mi-chemin 2,5 : au pair |
| 18 XOF par an | 2 | 18 | Mi-chemin 1,5 : au pair |
| 29,99 EUR tous les 3 mois | 10,00 | 119,96 | Deux décimales |
| 1,00 EUR tous les 10 jours | 3,04 | 36,50 | Cycle en jours |

- **FR-20.1** Chaque ligne du tableau est couverte par un test automatique.
- **FR-20.2** Trois abonnements à 1 000 XOF par semaine affichent 4 333 chacun et un total de **13 000**, et non 12 999.
- **FR-20.3** Aucun calcul de montant ne passe par un nombre flottant.

### FR-21 — Prochaine échéance

| Première date et cycle | Échéances suivantes |
|---|---|
| 31/01/2027, tous les mois | 28/02/2027, 31/03/2027, 30/04/2027 |
| 31/01/2028, tous les mois | 29/02/2028, 31/03/2028 |
| 29/02/2028, tous les ans | 28/02/2029, 28/02/2030, 28/02/2031, 29/02/2032 |
| 31/08/2026, tous les 6 mois | 28/02/2027, 31/08/2027 |
| 28/12/2026, toutes les semaines | 04/01/2027, 11/01/2027 |
| 24/12/2026, tous les 10 jours | 03/01/2027, 13/01/2027 |

- **FR-21.1** Chaque ligne du tableau est couverte par un test automatique.
- **FR-21.2** Les dates ne changent pas quand le fuseau horaire de l'appareil change, ni au passage à l'heure d'été.

### FR-22 — Avancement automatique

- **FR-22.1** Un abonnement mensuel actif dont l'échéance est le 28/12/2026 affiche le 28/03/2027 quand l'application est ouverte le 05/03/2027.
- **FR-22.2** Une échéance qui tombe aujourd'hui n'avance pas ; elle avance à partir du lendemain.
- **FR-22.3** Un abonnement actif avance, suivi ou non. En pause ou annulé, sa date est conservée.
- **FR-22.4** Un abonnement remis à « Actif » avec une date dépassée reprend son avancement au plus tard au prochain chargement.
- **FR-22.5** L'avancement n'ajoute aucune entrée à l'historique.

### FR-23 — Plusieurs devises

- **FR-23.1** Aucun montant n'est converti, et aucun total, graphique ou classement ne mélange deux devises.
- **FR-23.2** Chaque montant a le nombre de décimales de la table embarquée : aucune pour XOF, deux pour EUR, trois pour KWD.
- **FR-23.3** Un abonnement enregistré dont la devise est absente de la table reste visible, est signalé et n'entre dans aucun total.
- **FR-23.4** Un abonnement dans une devise retirée reste lisible et compté.

## 5. Calendrier

### FR-30 — Vue mensuelle

- **FR-30.1** Chaque échéance d'un abonnement actif et suivi figure au bon jour du mois affiché ; un abonnement hebdomadaire y figure plusieurs fois.
- **FR-30.2** On passe d'un mois à l'autre au clavier comme à la souris, et le mois affiché est annoncé.
- **FR-30.3** Aujourd'hui est repérable autrement que par la seule couleur.
- **FR-30.4** Un mois sans échéance le dit.

### FR-31 — Agenda

- **FR-31.1** L'agenda s'affiche par défaut sur mobile, la vue mensuelle sur grand écran ; on peut choisir l'autre.
- **FR-31.2** Les échéances sont dans l'ordre chronologique, avec le nom, la date et le montant.
- **FR-31.3** Pour un même mois, l'agenda et la vue mensuelle contiennent les mêmes échéances.

### FR-32 — Export `.ics`

- **FR-32.1** Le fichier contient les échéances des abonnements actifs et suivis, sur la période définie par V-4, et aucune autre.
- **FR-32.2** Chaque échéance est un événement d'une journée, avec le nom et le montant, à la même date que dans le calendrier de Ritmelia.
- **FR-32.3** Chaque événement porte une alarme à 9 h, le nombre de jours choisi avant l'échéance (V-4). Pour 1, 3 et 7 jours, le déclencheur vaut `-PT15H`, `-P2DT15H` et `-P6DT15H`.
- **FR-32.4** Le fichier est importé sans erreur dans Google Agenda, Calendrier d'Apple et Outlook. Un agenda peut appliquer ses propres rappels à la place des alarmes du fichier : le comportement réel de chacun est noté dans le compte rendu de T-141.
- **FR-32.5** Un nom contenant une virgule, un point-virgule, un accent ou un emoji est restitué correctement.
- **FR-32.6** Avant le téléchargement, l'écran dit que le fichier ne se met pas à jour tout seul. Sans abonnement actif et suivi, le bouton est désactivé.

## 6. Rappels

### FR-40 — Échéances à signaler

- **FR-40.1** Le délai se choisit parmi 1, 3 et 7 jours ; il vaut 3 jours par défaut et reste conservé après rechargement.
- **FR-40.2** Avec un délai de 3 jours, une échéance dans 0, 1, 2 ou 3 jours est signalée ; une échéance dans 4 jours ne l'est pas.
- **FR-40.3** Seuls les abonnements actifs et suivis sont signalés, par la couleur **et** par le texte du délai.
- **FR-40.4** Les Paramètres expliquent que Ritmelia ne peut pas prévenir quand il est fermé.

## 7. Statistiques

### FR-50 — Dépenses par catégorie

- **FR-50.1** Le graphique suit les règles de FR-04 et donne les mêmes montants que le tableau de bord.
- **FR-50.2** Les mêmes informations sont disponibles en texte pour les lecteurs d'écran.

### FR-51 — Abonnements les plus coûteux

- **FR-51.1** Le classement va du plus cher au moins cher en coût mensuel, séparément pour chaque devise.
- **FR-51.2** Il compare les valeurs exactes, avant arrondi ; à égalité, l'ordre est alphabétique.

### FR-52 — Comparaison mensuel et annuel

- **FR-52.1** Pour chaque devise, l'écran donne les totaux mensuel et annuel, identiques à ceux du tableau de bord.
- **FR-52.2** Chaque total est arrondi séparément : le total annuel n'est pas calculé à partir du total mensuel affiché.

Sans abonnement actif et suivi, l'écran des statistiques affiche un texte à la place des graphiques.

## 8. Données et paramètres

### FR-60 — Exporter

- **FR-60.1** Le fichier JSON contient tous les abonnements, quel que soit leur statut ou leur suivi, leur historique, les paramètres, la date d'export et `schemaVersion`.
- **FR-60.2** Le nom du fichier contient la date d'export.
- **FR-60.3** Exporter, tout supprimer puis importer avec « Remplacer » restitue des abonnements et un historique identiques.
- **FR-60.4** L'export fonctionne sans réseau et n'envoie rien.

### FR-61 — Importer

- **FR-61.1** Avant toute modification, un aperçu indique le nombre d'abonnements, leur liste et la date de la sauvegarde.
- **FR-61.2** Fermer l'aperçu ne modifie rien.
- **FR-61.3** Est refusé en entier, sans rien modifier, un fichier : qui n'est pas du JSON, auquel il manque un champ obligatoire, qui contient une valeur invalide ou une devise inconnue (nommée dans le message), qui dépasse 5 Mo ou qui vient d'une version plus récente (V-6).
- **FR-61.4** « Remplacer » annonce le nombre d'abonnements qui seront effacés, puis ne laisse que ceux du fichier, avec leur historique.
- **FR-61.5** « Fusionner » suit V-1. Importer deux fois le même fichier donne le même résultat qu'une seule fois.
- **FR-61.6** Un abonnement présent des deux côtés et modifié plus récemment sur l'appareil n'est pas écrasé par la fusion (V-1).
- **FR-61.7** Les paramètres de l'appareil ne changent pas (V-2).
- **FR-61.8** Si l'écriture échoue en cours d'import, les données d'avant l'import sont intactes.
- **FR-61.9** Un nom contenant du code HTML s'affiche comme du texte et n'exécute rien.

### FR-62 — Tout supprimer

- **FR-62.1** Deux confirmations successives sont demandées ; la première propose d'exporter d'abord.
- **FR-62.2** Abandonner à l'une ou l'autre ne modifie rien.
- **FR-62.3** Après la seconde, il ne reste dans IndexedDB ni abonnement, ni historique, ni paramètre de l'utilisateur, et la copie de la langue et du thème est effacée de `localStorage`.
- **FR-62.4** L'écran de première visite s'affiche, avec les réglages par défaut, et reste le même après rechargement.

### FR-63 — Thème

- **FR-63.1** Clair, Sombre et Système sont proposés ; Système est la valeur par défaut et suit l'appareil sans recharger.
- **FR-63.2** Le choix est conservé, et la page ne s'affiche jamais, même brièvement, dans l'autre thème au chargement.

### FR-64 — Langue

- **FR-64.1** Au premier lancement, la langue est la première des préférences du navigateur qui est le français ou l'anglais, sinon l'anglais.
- **FR-64.2** Changer de langue traduit toute l'interface, messages d'erreur et textes pour lecteurs d'écran compris, sans perdre de données.
- **FR-64.3** Le choix est conservé après rechargement et prime sur la langue du navigateur.
- **FR-64.4** Dates et montants suivent la langue ; le montant, la devise et le nombre de décimales ne changent pas.
- **FR-64.5** Les noms et les notes saisis ne sont jamais traduits.

### FR-65 — Rappel de sauvegarde

- **FR-65.1** Le bandeau apparaît dans les conditions de V-3 : 30 jours après le dernier export avec des changements depuis, il est visible ; après 29 jours, ou sans aucun changement, il ne l'est pas.
- **FR-65.2** Exporter depuis le bandeau le fait disparaître ; « Plus tard » le masque 7 jours (V-3).
- **FR-65.3** Le bandeau n'empêche aucune action et n'apparaît jamais sans abonnement.
- **FR-65.4** Il dit que les données sont uniquement sur cet appareil.

## 9. Écarts connus de la maquette

La maquette montre l'apparence et les parcours ; elle n'est pas la référence des calculs. L'application devra suivre ce document sur ces points :

- modifier un abonnement y redéfinit toujours le jour d'ancrage (contraire à FR-11.4) et refuse une date passée non modifiée (FR-11.5) ;
- le classement et les pourcentages y utilisent des nombres flottants (FR-04, FR-51.2) ;
- le rappel de sauvegarde (FR-65), le signalement des noms identiques à l'import (V-1) et la mention de l'heure des alarmes (V-4) n'y figurent pas.

## 10. Hors de ce document

- Exigences **S** et **L** : FR-16, FR-17, FR-24, FR-41, FR-42 et le graphique de FR-53.
- Mémorisation du dernier filtre choisi dans la liste : aucune règle n'est décidée.
