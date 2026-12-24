# Suivi d'avancement — Ritmelia

> Mettre à jour à chaque tâche intégrée à `main` ou décision prise. Entrées les plus récentes en haut.

## État actuel

| Phase | Statut |
|---|---|
| 1 — Cadrage | ✅ **Terminée** : [PR #1](https://github.com/BriceT05/EasyPay/pull/1) fusionnée dans `main` le 2026-12-17 à 15:48 UTC (commit de fusion `2f062d9`) |
| 2 — Revue et décisions | ✅ **Terminée** le 2026-12-23 : D-01 approuvée le 2026-12-17 (commit `b60788a`) ; D-02 à D-15 approuvées le 2026-12-20 ; **toutes les décisions D-01 à D-15 sont approuvées** ; audit documentaire T-010 réalisé, arbitrages C1 et C2 et leurs compléments approuvés et documentés le 2026-12-20 ; lot 1 de corrections documentaires appliqué le 2026-12-21 ; règle de validation des formulaires approuvée et documentée le 2026-12-21 ; absence de devise principale au MVP approuvée et documentée le 2026-12-21 ; modalités de déploiement de D-09 approuvées et documentées le 2026-12-21 ; infrastructure i18n en phase 4.0 approuvée et documentée le 2026-12-21 ; règle d'inclusion D-07 (échéances, calendrier, `.ics`, rappels) approuvée et documentée le 2026-12-21 ; exclusion des abonnements non suivis de FR-04 et FR-50 à FR-52 approuvée et documentée le 2026-12-21 ; compteurs FR-01 (tous les abonnements, suivis ou non) approuvés et documentés le 2026-12-21 ; avancement de la date FR-22 (actifs uniquement) approuvé et documenté le 2026-12-21 ; filtre par suivi de la liste (suivis par défaut) approuvé et documenté le 2026-12-21 ; valeurs par défaut à la création (`active`, suivi) approuvées et documentées le 2026-12-21 ; calcul des totaux par devise (point 1 de D-08) approuvé et documenté le 2026-12-21 ; valeurs intermédiaires en fractions `BigInt` (point 2 de D-08) approuvées et documentées le 2026-12-21 ; table ISO 4217 embarquée (point 3 de D-08) approuvée et documentée le 2026-12-21 ; formatage des montants (point 4 de D-08) approuvé et documenté le 2026-12-21 ; REQUIREMENTS §3.3 harmonisé avec D-08 le 2026-12-23 ; taux de change manuels (point 5 de D-08) approuvés et documentés le 2026-12-23 ; valeurs non monétaires (point 6 de D-08) approuvées et documentées le 2026-12-23 ; contenu de la table ISO 4217 (point 7 de D-08) approuvé et documenté le 2026-12-23 ; mise à jour de cette table (point 8 de D-08) approuvée et documentée le 2026-12-23 ; D-07 entièrement arbitrée le 2026-12-23 (décision par délégation du PO) ; points 1 à 6 de D-05 arbitrés le 2026-12-23 (décision par délégation du PO) ; choix techniques de T-024 et budget NFR-01 arbitrés le 2026-12-23 (décision par délégation du PO) ; points restants de D-06 et D-11 à D-14 et points mineurs de l'audit arbitrés le 2026-12-23 (décision par délégation du PO) ; **clôture demandée par le PO le 2026-12-23** |
| 3 — Conception | ✅ **Terminée** le 2026-12-23 : parcours, maquette, critères d'acceptation, couleurs, textes de confidentialité et analyse concurrentielle validés par le PO ; entretiens (T-014) reportés pendant la phase 4 |
| 4 — Développement | 🟦 En cours depuis le 2026-12-23 : phase 4.0 ; socle technique (T-100) thèmes (T-101) et police (T-103) en place le même jour ; calculs et règles de la phase 4.1 terminés (T-110 à T-113) ; phase 4.2 commencée avec le stockage local (T-120), les écrans des abonnements (T-121), la sauvegarde (T-122), l'écran Paramètres (T-123), le choix de la langue (T-201) et le tableau de bord (T-130) ; phase 4.4 commencée avec le calendrier (T-140) et l'export vers un agenda (T-141, essais d'import à faire) ; rappels dans l'application vérifiés (T-142) ; écran Statistiques en place (T-150) ; application installable et utilisable hors ligne (T-160) ; audit final mesuré et corrigé, sauf lecteur d'écran (T-170) ; navigateurs vérifiés sur ordinateur et Safari essayé sur un vrai iPhone, sauf Safari sur Mac et Samsung Internet (T-171) ; application en ligne sur Cloudflare Pages (T-102) ; nom « Ritmelia » choisi par le PO, logo adapté et adresse https://ritmelia.pages.dev, achat de `ritmelia.app` reporté (T-012) |

## Journal

### 2026-12-24 — Branche `main` protégée (T-016)

Règle « Protection de main » créée par le PO dans GitHub : suppression de `main` et push forcés interdits. Aucune Pull Request ni revue exigée : le commit direct reste possible.

**Vérifié** : les deux règles, et elles seules, sont actives sur `main` (lecture de l'API de GitHub). Ni suppression ni push forcé n'ont été tentés.

### 2026-12-24 — Essai sur un vrai iPhone (T-171)

Essai fait par le PO dans Safari, sur https://ritmelia.pages.dev : « tout marche ». Parcours proposé : ajout d'un abonnement, installation sur l'écran d'accueil, réouverture en mode avion.

**Non précisés** : modèle de l'iPhone et version d'iOS.

**Restent ouverts** : Safari sur Mac et Samsung Internet (T-171) ; vrai lecteur d'écran (T-170).

### 2026-12-24 — Ancienne adresse supprimée (T-012)

Projet Cloudflare Pages `easypay-app` et adresse `easypay-app.pages.dev` supprimés avec l'accord du PO, qui n'y avait saisi aucun abonnement. Reste un seul site, https://ritmelia.pages.dev, donc un seul build par push.

### 2026-12-24 — Nouvelle adresse : ritmelia.pages.dev (T-012)

**Décision du PO** : `ritmelia.app` est le domaine retenu, mais son achat est reporté. En attendant, adresse gratuite de Cloudflare Pages au nom du produit.

**Fait** : projet Cloudflare Pages `ritmelia`, avec les mêmes réglages que `easypay-app` (dépôt, `main` en production, prévisualisations désactivées, aucune mesure d'audience).

**Vérifié sur https://ritmelia.pages.dev** : 84 tests réussis sur 84 (sécurité, hors ligne, thème, police et stockage, dans Chromium, Firefox et WebKit) ; HTTP redirigé vers HTTPS ; adresse inconnue ouverte par l'application ; fichier absent en erreur 404.

**À savoir**
- L'ancienne adresse reste en ligne. Les données ne passent pas d'une adresse à l'autre : il faut les exporter puis les restaurer.
- Chaque push lance maintenant deux builds, sur les 500 par mois de l'offre gratuite.

**Reste ouvert** : retrait de l'ancienne adresse, à décider par le PO.

### 2026-12-24 — Logo adapté au nom Ritmelia (T-012)

**Demande du PO** : garder le logo et remplacer seulement le « e » par un « r ».

**Fait** : lettre redessinée dans l'image d'origine, avec la même hauteur, une épaisseur proche et des bouts arrondis ; dégradé reconstitué à la place du « e ». Logo de l'interface, icône d'onglet et icônes d'installation refaits aux mêmes dimensions. L'original est conservé dans `docs/design/logo.png`.

**Vérifié** : contour du portefeuille inchangé ; « r » lisible dès 16 px.

**À savoir** : la maquette validée garde l'ancien logo ; une application déjà installée peut afficher l'ancienne icône pendant un temps.

### 2026-12-24 — Nouveau nom : Ritmelia (T-012)

**Choix du PO** le 2026-12-24, conformément à D-12 (le nouveau nom est choisi par le PO après une première vérification).

**Vérifié le 2026-12-24**
- Marques : aucune marque contenant « ritmelia » dans TMview (base de l'EUIPO, plus de 144 millions de marques de nombreux pays) ; recherche contrôlée avec « easypay », qui donne bien des résultats. Noms proches trouvés : Rimelia (papeterie et commerce, Argentine) et Rituelia (bougies, cosmétiques et services, États-Unis et Turquie).
- `ritmelia.com` et `ritmelia.app` libres ; aucune application de ce nom dans l'App Store français ; rien trouvé sur le web.
- Ce n'est pas un avis juridique : TMview ne couvre pas tous les pays et n'est pas un registre officiel.

**Fait** : nom remplacé dans l'interface en français et en anglais, le titre des pages, l'application installée et les documents en vigueur.

**Inchangés** : texte de D-12 et des autres décisions, anciennes entrées de ce journal, maquette validée, nom du dépôt, adresse du site, identifiants techniques. Les données et les sauvegardes existantes restent donc valables.

**Mise en ligne (T-102)** : le Worker `easypay` signalé ci-dessous a été supprimé le 2026-12-24, avec l'accord du PO.

**Restent ouverts**
- Domaine : rien n'est acheté. Changer d'adresse impose d'exporter puis de restaurer ses données.
- Logo : l'initiale « e » ne correspond plus au nom.
- Avis d'un professionnel sur la marque avant le lancement public.

### 2026-12-24 — Mise en ligne (T-102)

EasyPay est en ligne : https://easypay-app.pages.dev. Projet Cloudflare Pages `easypay-app`, relié au dépôt, `main` en production, prévisualisations désactivées, aucune mesure d'audience, aucun autre service.

**Vérifié sur l'adresse réelle**
- 84 tests réussis sur 84 : sécurité, hors ligne, thème, police et stockage, dans Chromium, Firefox et WebKit (formats ordinateur et iPhone).
- En-têtes de sécurité présents ; HTTP redirigé vers HTTPS ; adresse inconnue ouverte par l'application ; fichier absent en erreur 404, sans mise en cache ; `sw.js` vérifié à chaque visite.
- LCP Lighthouse mobile : 2,27 s (médiane de 3) pour l'accueil, le Calendrier et les Statistiques, sous la limite de 2,5 s.

**Restent ouverts**
- Un Worker `easypay`, créé par erreur pendant la liaison, est relié au même dépôt. Il n'est pas public et ses builds échouent. Suppression à confirmer par le PO.
- Essais sur de vrais téléphones, maintenant possibles (T-170, T-171).

### 2026-12-24 — Préparation de la mise en ligne (T-102)

**Fait dans le dépôt**
- En-têtes de sécurité dans `public/_headers` : Content Security Policy stricte (tout vient du site ; seul le script du thème est autorisé, par son empreinte), HTTPS imposé, page non intégrable dans un autre site, aucune adresse transmise aux autres sites.
- `pnpm preview` envoie les mêmes en-têtes : tous les tests dans le navigateur passent avec eux. Trois tests ajoutés, dont un script étranger réellement bloqué.
- Routage : Cloudflare Pages renvoie `index.html` pour une adresse inconnue. `public/assets/404.html` fait exception pour les fichiers absents, afin que le mode hors ligne n'enregistre pas une page à la place d'un script.
- Cache : règle par défaut de Cloudflare conservée (vérification à chaque visite), adaptée à `sw.js`. Le service worker évite déjà les téléchargements répétés.

**Test du mode hors ligne corrigé** : il échouait parfois, avec ou sans les en-têtes. Une page rechargée pile pendant l'activation du service worker n'est prise en charge qu'au chargement suivant ; l'application s'ouvre pourtant bien hors ligne. Dans WebKit, l'état lu par la page peut aussi rester « activating ». Le test attend maintenant un service worker actif, puis coupe le réseau.

**Limites de l'offre gratuite** (documentation Cloudflare lue le 2026-12-24) : 500 builds par mois, un à la fois, 20 minutes chacun ; 20 000 fichiers par site, 25 Mio par fichier.

**Restent ouverts**
- Relier Cloudflare au dépôt : l'autorisation GitHub revient au PO. Le site n'est pas encore en ligne ; en-têtes, erreur 404 et mode hors ligne à vérifier sur l'adresse réelle.
- `easypay.pages.dev` est déjà utilisé par un autre site.
- Les données sont liées à l'adresse du site : au passage à un domaine personnalisé (T-012), il faudra exporter puis restaurer.
- Cloudflare conseille désormais Workers pour les nouveaux projets ; Pages reste disponible. D-09 est appliquée telle quelle.

### 2026-12-24 — Compatibilité des navigateurs (T-171)

**Vérifié** : tous les tests dans Firefox 162, WebKit 27.2 (moteur de Safari, version Windows, formats ordinateur et iPhone), Edge et Chrome 159. Dernier passage complet : 587 réussis, 2 ignorés, 1 échec. Rendu comparé à l'œil dans les trois moteurs : identique, sauf le champ de date, que WebKit pour Windows ne dessine pas.

**Corrigé dans l'application**
- Mise à jour hors ligne (tous navigateurs, vu dans Chrome) : la nouvelle version s'activait environ 30 s après l'ouverture et rechargeait la page, au risque de perdre une saisie. Dès la première action, la page ne se recharge plus ; la version arrive au chargement suivant. Vérifié trois fois dans Chrome sans outil de test.
- WebKit pour Windows : plantage au changement de section quand la barre de défilement apparaissait. Elle est maintenant toujours présente. Non vérifié sur un vrai Safari.
- Safari : focus rendu au bouton qui a ouvert un panneau, focus conservé quand « Annuler » disparaît, panneau qui se ferme en glissant à la souris.
- Firefox : pas d'animation de section au clavier, élément choisi avec Tab entièrement visible au-dessus de la barre du bas.
- Boutons « Tout supprimer » et « Continuer sans exporter » : contraste au survol de 4,26, sous le minimum de 4,5 ; fond rouge doux à la place du gris.

**Tests** : adaptés aux différences entre navigateurs ; ajout de la mise à jour tardive et du contraste au survol. Commande `pnpm test:compat`, hors de la CI. Le test de mise à jour est ignoré dans Edge et Chrome installés, car Playwright y retarde l'activation.

**Restent ouverts**
- Vrai Safari (Mac, iPhone) et Samsung Internet : non testés, faute d'appareil.
- Versions précédentes des navigateurs (NFR-11 en demande deux) : non testées.
- WebKit : une fois, le mode hors ligne n'était pas prêt après 15 s ; 16 essais suivants réussis, cause non établie.

### 2026-12-24 — Audit final (T-170)

**Mesures** (application construite, servie compressée en local ; Chromium)

| Exigence | Avant | Après |
|---|---|---|
| NFR-01, LCP Lighthouse mobile, accueil | 2,63 s | 2,47 s (médiane de 3 ; une mesure à 2,63 s) |
| NFR-01, LCP, Calendrier et Statistiques | environ 2,6 s | 2,47 s (médiane de 3) |
| NFR-02, plus long blocage avec 500 abonnements, sans ralentissement | 316 ms (tri) | 51 ms |
| NFR-02, même mesure, processeur ralenti 4 fois | 2 521 ms (tri) | 410 ms (ouverture), 195 ms (tri) |
| Lighthouse : accessibilité, bonnes pratiques, référencement | 100, 100, 91 | 100, 100, 100 |

- NFR-03 : aucun défilement horizontal de 320 à 1920 px, sur les cinq écrans, en français et en anglais.
- NFR-04 : aucune erreur axe, règle WCAG 2.2 sur la taille des cibles comprise ; contrastes d'au moins 4,68 dans les cas qu'axe ne tranche pas ; texte à 200 % lisible ; parcours complet au clavier.

**Corrigé**
- Liste de 500 abonnements : formats réutilisés, lignes redessinées seulement si elles changent, lignes hors de l'écran ni dessinées ni animées.
- Mobile et tablette : la barre du bas ne cache plus l'élément choisi au clavier.
- Premier affichage : les pages à la demande se préchargent après les données ; logo de l'interface réduit de 15,8 à 5,4 Ko.
- Description de la page, dans la langue de l'utilisateur ; même texte que l'accueil et le manifeste.

**Restent ouverts**
- LCP : marge faible sous 2,5 s. À mesurer de nouveau en ligne (T-102).
- INP réel sur un téléphone : non mesuré ; seuls les blocages l'ont été.
- Essai avec un vrai lecteur d'écran (NVDA, VoiceOver, TalkBack) : non fait.
- Limite connue : à 320 px, si l'utilisateur force l'espacement du texte (WCAG 1.4.12), les noms d'onglets et les deux montants des Statistiques se touchent, et cette page déborde de 9 px.

### 2026-12-24 — Installation et mode hors ligne (T-160)

**Réalisé**
- Après la première visite, toute l'application est enregistrée sur l'appareil, police comprise : elle s'ouvre et s'utilise sans réseau (NFR-06).
- Application installable : manifeste et icônes tirées du logo d'origine, sans le redessiner.
- Mises à jour : une nouvelle version se télécharge en arrière-plan et s'applique au chargement suivant. Elle ne recharge jamais la page pendant une saisie.
- Stockage durable (`navigator.storage.persist`) demandé au premier abonnement enregistré, puis à l'ouverture de l'application installée. Le navigateur peut refuser : la sauvegarde reste nécessaire.
- La barre du système prend la couleur du thème (`theme-color`).

**Dépendance ajoutée** : `vite-plugin-pwa` 2.0.0 (MIT), retenue par T-024 et utilisée seulement pour construire l'application. Avec elle, 335 paquets de développement s'ajoutent au fichier de verrouillage ; `pnpm audit` ne signale aucune faille connue. L'un d'eux, `glob` 11.1.0, est déclaré obsolète par ses auteurs.

**Problèmes rencontrés**
- La première installation du paquet s'est bloquée et a été arrêtée ; la seconde a abouti. Cause non établie.
- Défaut antérieur à T-160, trouvé par un test intermittent et corrigé dans un commit séparé : pendant que la question « Supprimer … ? » se dépliait, sa zone pouvait défiler et le bouton glisser sous le pointeur ; le clic était alors perdu et rien n'était supprimé.

**Restent ouverts**
- En-têtes de cache de `sw.js` sur Cloudflare : T-102. Un `sw.js` gardé en cache retarderait les mises à jour.
- Nom du manifeste : « EasyPay » reste un nom de travail (T-012).
- Aucune invitation à installer dans l'interface : la maquette n'en prévoit pas, le navigateur propose la sienne.
- Non testé : installation réelle sur un téléphone, Firefox, Safari, lecteur d'écran.

### 2026-12-24 — Statistiques (T-150)

**Réalisé**
- Quatrième section, « Statistiques » : totaux par mois et par an, classement des abonnements les plus coûteux, répartition par catégorie. Une seule devise à la fois ; le choix n'apparaît qu'à partir de deux devises.
- Classement sur les coûts mensuels exacts, avant arrondi, puis par ordre alphabétique (`rankByCost`). Les totaux et la répartition viennent des mêmes calculs que le tableau de bord.
- Un appui sur une ligne du classement ouvre le détail de l'abonnement.
- Page chargée à la demande, comme le calendrier. Graphiques en HTML et CSS, sans bibliothèque (T-024).
- Composants partagés avec le tableau de bord et le calendrier : `Breakdown`, `RollingAmount` et `AmountRow` (auparavant `RenewalRow`).

**Vérifié** : FR-50.1, FR-50.2, FR-51.1, FR-51.2, FR-52.1, FR-52.2 et l'écran sans abonnement actif et suivi.

**Précisions par rapport à la maquette, à confirmer par le PO**
- Le titre « Par catégorie » devient « Par catégorie, par mois », car l'écran montre aussi des montants annuels.
- Au-delà de quatre devises, une liste déroulante remplace les boutons.

**Restent ouverts**
- Le classement montre tous les abonnements comptés, comme la maquette : sur téléphone, une longue liste repousse la répartition vers le bas.
- Non testé : Firefox, Safari, vrai téléphone, lecteur d'écran.

### 2026-12-24 — Phase 4.4 : rappels dans l'application (T-142)

**Constat** : les quatre critères de FR-40 étaient déjà remplis par le code livré avec les Paramètres (T-123), le tableau de bord (T-130) et le calendrier (T-140). La maquette validée ne prévoit pas d'autre affichage : aucun n'a été ajouté, et l'application n'a pas changé.

**Réalisé**
- Tests ajoutés : couleur réellement différente d'une échéance proche, exclusion d'une échéance proche en pause, annulée ou non suivie, délais de 1, 3 et 7 jours dans l'agenda du calendrier, limites des délais de 1 et 7 jours.
- Les trois tests navigateur ont été vus en échec sur une version volontairement cassée, restaurée ensuite.

**Vérifié** : FR-40.1 à FR-40.4.

**À savoir**
- Le tableau de bord montre cinq renouvellements au plus (FR-03.1) : avec un délai de 7 jours, une sixième échéance proche n'est signalée que dans le calendrier.
- La grille du mois ne distingue pas les échéances proches, comme dans la maquette ; l'agenda les signale.
- Non testé : Firefox, Safari, vrai téléphone, lecteur d'écran.

### 2026-12-24 — Phase 4.4 : export vers un agenda (T-141)

**Réalisé**
- Bouton « Exporter vers un agenda » sous le calendrier. Un panneau explique le contenu du fichier, l'heure des rappels et l'absence de mise à jour automatique, puis télécharge un fichier `.ics` daté.
- Fichier iCalendar (RFC 5545) écrit sans bibliothèque (`src/domain/calendar/ics.ts`) : une journée par échéance, avec le nom, le montant et une alarme à 9 h selon le délai choisi (V-4).
- Période : d'aujourd'hui au même jour un an plus tard, compris, et au moins la prochaine échéance de chaque abonnement.
- Les identifiants des événements restent les mêmes d'un export à l'autre, pour qu'un agenda puisse reconnaître une échéance déjà importée.
- Sans abonnement actif et suivi, le bouton de téléchargement est désactivé et le panneau dit pourquoi.

**Vérifié** : FR-32.1 à FR-32.3, FR-32.5 et FR-32.6, en relisant le fichier dans les tests.

**Restent ouverts**
- **FR-32.4 n'est pas vérifié** : l'import dans Google Agenda, Calendrier d'Apple et Outlook demande un essai réel, à noter ici. T-141 reste en cours jusque-là.
- Après un changement de date ou une suppression, un nouvel import ne retire pas les anciens événements : il faut les supprimer dans l'agenda.
- Non testé : Firefox, Safari, vrai téléphone, lecteur d'écran.

### 2026-12-23 — Phase 4.4 : calendrier (T-140)

**Réalisé**
- Écran Calendrier (`/calendar`), troisième onglet : vue du mois ou agenda, mois par mois à partir du mois en cours. Le mois s'affiche d'abord à partir de 768 px, l'agenda en dessous.
- Une phrase sous le titre donne le nombre de renouvellements du mois, ou dit qu'il n'y en a aucun ; elle est annoncée aux lecteurs d'écran.
- Le détail d'un abonnement s'ouvre depuis les deux vues.
- Animations : le nouveau mois arrive du côté demandé, puis ses échéances apparaissent semaine par semaine. Immédiat au clavier et en mouvement réduit.
- La page est chargée à la demande (ARCHITECTURE §7), dès le premier affichage terminé. Si le chargement échoue, un message propose de recharger.

**Précisions, à confirmer par le PO**
- Sur téléphone, la maquette ouvrait le détail en touchant un point de couleur, sans nom et trop petit pour le doigt. Toucher un jour affiche maintenant ses échéances sous le mois.
- La semaine commence le lundi dans les deux langues.
- Les échéances déjà passées du mois en cours ne sont pas affichées, comme dans la maquette.

**Corrigé en cours de route**
- Le focus se perdait quand une modification faisait disparaître l'élément qui le portait, juste après la fermeture du panneau. Corrigé pour tous les écrans.

**Vérifié** : FR-13.1, FR-14.1 (calendrier), FR-30.1 à FR-30.4, FR-31.1 à FR-31.3.

**Restent ouverts**
- L'invitation à exporter vers un agenda, présente dans la maquette, viendra avec T-141.
- Non testé : Firefox, Safari, vrai téléphone, lecteur d'écran.

### 2026-12-23 — Phase 4.2 : tableau de bord (T-130)

**Réalisé**
- Tableau de bord conforme à la maquette, devenu l'accueil (`/`) : compteurs, dépense estimée par mois ou par an, ligne de temps des 30 prochains jours, cinq prochains renouvellements, répartition par catégorie.
- Un total par devise, jamais additionnés ni convertis. La devise choisie règle la ligne de temps et la répartition.
- Écran de première visite. Le premier ajout affiche les premiers totaux ; les suivants mènent à la liste, comme dans la maquette.
- Le délai choisi dans les Paramètres met en évidence les échéances proches, par la couleur et par le texte.
- Le rappel de sauvegarde a rejoint le tableau de bord. Une adresse inconnue et la suppression totale y ramènent.
- Animations : chiffres qui défilent, total choisi qui grandit, repères et barres qui glissent vers leur nouvelle valeur, repère d'onglet qui glisse. Rien ne bouge en mouvement réduit.
- Le détail et le formulaire d'un abonnement s'ouvrent depuis les deux écrans avec le même panneau.

**Précisions, à confirmer par le PO**
- La devise affichée en premier est celle du plus grand nombre d'abonnements comptés, puis l'ordre alphabétique.
- Plusieurs prélèvements le même jour partagent un repère, qui porte leur nombre et leur somme.

**Corrigé en cours de route**
- Le focus se perdait après un ajout quand le bouton d'origine avait disparu.

**Vérifié** : FR-01 à FR-05, FR-40.2, FR-40.3 (tableau de bord), FR-62.4.

**Restent ouverts**
- Les onglets Calendrier et Statistiques apparaîtront avec T-140 et T-150.
- Sur le poste de développement (Windows), Playwright s'est parfois arrêté sans bilan, avec un code de réussite, après un test en échec dont il enregistrait la trace. Avec `--trace off`, ou avec `CI=1`, l'échec était bien signalé. Cause non établie : en local, un résultat ne compte que si le bilan final (« N passed ») est affiché.
- Non testé : Firefox, Safari, vrai téléphone, lecteur d'écran.

### 2026-12-23 — Phase 4.2 : écran Paramètres, navigation et choix de la langue (T-123, T-201)

**Réalisé**
- Écran Paramètres conforme à la maquette : thème, langue, délai des échéances à signaler, sauvegarde, confidentialité, avis, suppression totale.
- Navigation : barre latérale à partir de 1024 px ; en dessous, barre du bas et icône Paramètres dans l'en-tête. Chaque section a son adresse (`/subscriptions`, `/settings`) et son titre d'onglet ; le bouton Retour fonctionne.
- Changement de section animé à la souris et au toucher, immédiat au clavier et en mouvement réduit.
- Langue choisie enregistrée dans IndexedDB, avec sa copie `localStorage` (D-05, point 5). T-201 est terminée en même temps : un sélecteur de langue sans conservation du choix n'aurait pas de sens.
- Le délai (1, 3 ou 7 jours) et la langue figurent dans le fichier de sauvegarde ; l'import ne les applique pas (V-2).
- Dépendance ajoutée : `react-router` 8.5.5 (licence MIT, retenue par T-024).

**Vérifié** : FR-40.1, FR-40.4, FR-63.1, FR-63.2, FR-64.1 à FR-64.5.

**Restent ouverts**
- Le délai est enregistré mais ne change encore rien à l'écran : la mise en évidence arrive avec T-130 et T-142.
- La barre du bas ne montre que « Abonnements » ; les autres onglets apparaîtront avec leurs écrans (T-130, T-140, T-150).
- Les adresses directes demandent une règle de routage chez l'hébergeur, à vérifier avec T-102.
- Vite signale un fichier JavaScript de plus de 500 Ko avant compression. Le budget NFR-01 reste respecté (161 Ko gzip sur 200) ; les pages Calendrier et Statistiques seront chargées à la demande.
- Non testé : Firefox, Safari, vrai téléphone, lecteur d'écran.

### 2026-12-23 — Phase 4.2 : sauvegarde, restauration et suppression totale (T-122)

**Réalisé**
- Export d'un fichier JSON daté avec `schemaVersion` 1 : abonnements, historique et paramètres (`src/domain/backup/`, `src/data/backup-repository.ts`).
- Import avec aperçu, puis « Fusionner » ou « Remplacer » (V-1, V-2, V-6). Tout est écrit ou rien ; un fichier douteux est refusé en entier.
- Suppression totale après deux confirmations : toutes les tables et les copies de `localStorage` sont vidées.
- Rappel de sauvegarde (V-3). Une suppression compte comme un changement.
- Après un import ou une suppression totale, les « Annuler » encore affichés sont retirés : ils ramèneraient des données effacées.

**Vérifié** : FR-60.1 à FR-60.4, FR-61.1 à FR-61.9, FR-62.1 à FR-62.3, FR-65.1 à FR-65.4.

**Restent ouverts**
- Emplacements provisoires : réglages en bas de page (T-123), rappel en haut de la page des abonnements (T-130). L'écran de première visite de FR-05 et FR-62.4 viendra avec T-130 ; d'ici là, la liste vide s'affiche.
- Abonnements illisibles : absents du fichier exporté, avec un message qui donne leur nombre ; comptés parmi ceux que « Remplacer » efface ; réparés par « Fusionner » si le fichier contient une version valide. À confirmer par le PO.
- Sur un nouvel appareil, le rappel peut s'afficher juste après une restauration, car aucun export n'y a encore été fait (application stricte de V-3).
- La clé `localStorage` de la langue (T-201) devra commencer par `subscription-tracker:` pour être effacée avec les autres.
- Non testé : Firefox, Safari, vrai téléphone, lecteur d'écran.

### 2026-12-23 — Phase 4.2 : liste, détail et formulaire des abonnements (T-121)

**Réalisé**
- Liste avec recherche, filtres (suivi, statut, catégorie) et tri ; détail ; ajout et modification dans un panneau ; suppression annulable pendant 5 secondes (`src/features/subscriptions/`, `src/components/ui/`).
- La suppression efface tout de suite l'abonnement et son historique ; « Annuler » les réécrit à l'identique. Fermer l'application pendant le délai ne laisse donc rien derrière (V-5).
- Mouvements de DESIGN_SYSTEM §5 : panneau glissable sur mobile, lignes qui glissent vers leur place, abonnement ajouté mis en évidence. Le réglage « mouvement réduit » est respecté.
- Deux règles validées par le PO : jour d'origine après un changement de type de cycle (FR-11.4), abonnements illisibles conservés et signalés (FR-10.10).
- Icônes : `lucide-react` 1.94.0 (T-024). La version 1.96.0, publiée le jour même, a été écartée.

**Corrigé en cours de route** : quand la base ne s'ouvrait pas, aucun message ne s'affichait, car Dexie ne transmet pas cet échec.

**Restent ouverts**
- La devise proposée est celle du dernier abonnement ajouté, sinon XOF comme dans la maquette : à confirmer par le PO.
- Le choix du thème reste en bas de page jusqu'à l'écran Paramètres (T-123).
- Non testé : Firefox, Safari, vrai téléphone, lecteur d'écran.

### 2026-12-23 — Phase 4.2 : stockage local et historique (T-120)

**Réalisé**
- Base IndexedDB avec Dexie, version 1 : abonnements, historique, paramètres (`src/data/`). Le reste de l'application passe par des interfaces, jamais par Dexie (D-01, D-02).
- Chaque changement de prix ou de statut est enregistré dans l'historique en même temps que l'abonnement : les deux réussissent ou aucun (V-7). La suppression efface aussi l'historique.
- Les échéances passées avancent à l'ouverture de l'application (FR-22). Cela ne compte pas comme une modification, pour ne pas fausser la fusion à l'import (V-1).
- Le thème est enregistré dans la base, qui l'emporte sur la copie de `localStorage` (D-05, point 5).

**Vérifié** : FR-10.10, FR-11.4, FR-12.4, FR-22.4, FR-22.5, HIS.1 et HIS.2, côté stockage ; échéances et thème testés aussi dans la vraie base de Chrome. Sans base disponible, l'application démarre.

**Restent ouverts**
- Aucune migration n'existe encore : un test bloque tout changement de la version 1, pour obliger à en écrire une (NFR-09).
- Un enregistrement abîmé est conservé et signalé par le code ; le message à afficher est à définir avec la liste (T-121).
- Délai d'annulation de 5 secondes (FR-12) : T-121. Suppression totale (FR-62) : T-122.
- Le JavaScript initial passe de 69 à 125 Ko sur 200, à cause de Dexie et Zod : à surveiller avec les prochains écrans.

### 2026-12-23 — Phase 4.1 : validation d'un abonnement (T-113)

**Réalisé**
- `src/domain/subscription/schema.ts` : règles de REQUIREMENTS §1 pour chaque champ, avec Zod. Les types du code en sont déduits.
- Une devise inconnue est refusée à la saisie et à l'import, mais tolérée pour un abonnement déjà enregistré (D-08).
- `src/domain/money/parse.ts` : lecture d'un prix saisi, avec virgule ou point, sans nombre flottant (FR-10.6). « 1.234,56 » est refusé plutôt que deviné.
- La fréquence est limitée à 999 partout, comme dans le formulaire (FR-10.5).

**Vérifié** : chaque champ manquant et chaque valeur invalide testés ; la validation ne génère pas de code à la volée, ce que la future politique de sécurité interdira (T-102).

**Restent ouverts**
- Règles propres au formulaire (date passée, messages d'erreur) : T-121. Format de l'historique : T-120. Fichier d'import complet : T-122.
- À préciser avec T-121 : le jour d'origine à retenir quand un abonnement passe d'un cycle en jours ou en semaines à un cycle en mois sans changement de date. FR-11.4 conserve l'ancien jour, qui peut différer de la prochaine échéance affichée.

### 2026-12-23 — Phase 4.1 : prochaines échéances (T-112)

**Réalisé**, dans `src/domain/billing/renewal.ts` : prochaine échéance avec conservation du jour d'origine en fin de mois, avancement automatique des abonnements actifs, date du jour selon l'appareil.

**Vérifié** : les six lignes du tableau de FR-21, dans quatre fuseaux horaires et aux changements d'heure ; FR-22.1 à FR-22.3.

**Restent ouverts** : déclencher l'avancement au chargement de l'application (FR-22.4) et ne rien ajouter à l'historique (FR-22.5) viennent avec la base de données locale (T-120).

### 2026-12-23 — Phase 4.1 : coûts mensuels et annuels (T-111)

**Réalisé**, dans `src/domain/billing/cost.ts` : coût mensuel et annuel de chaque abonnement, et totaux séparés par devise, calculés sur les valeurs exactes et arrondis une seule fois.

**Vérifié** : les huit lignes du tableau de FR-20 ; l'exemple de référence (9 500 et 114 000 XOF) ; trois abonnements à 1 000 XOF par semaine donnent 13 000 et non 12 999 (FR-20.2) ; deux devises ne sont jamais additionnées (FR-23.1).

**Reste ouvert** : le choix des abonnements à compter (actifs et suivis, FR-02) vient avec le tableau de bord (T-130).

### 2026-12-23 — Phase 4.1 : montants et devises (T-110)

**Réalisé**, dans `src/domain/money/`
- Table de 155 devises, tirée de la liste officielle de SIX publiée le 2026-09-17. Les 23 codes qui ne sont pas des monnaies courantes (métaux, fonds, unités de compte, test) sont écartés, comme décidé en D-08.
- Calculs en fractions exactes, arrondi Half Even au résultat final, puis affichage selon la langue sans nouvel arrondi.

**Vérifié** : FR-23.2 testé (aucune décimale pour XOF, deux pour EUR, trois pour KWD) ; une devise inconnue n'est jamais affichée avec des décimales supposées.

**Restent ouverts** : le signalement d'une devise inconnue à l'écran (FR-23.3) vient avec la liste des abonnements ; la phase 4.0 attend la mise en ligne (T-102).

### 2026-12-23 — Correction : alignement des chiffres sous Linux (T-103)

- Le premier envoi de T-103 a échoué sur GitHub : sous Linux, Chromium arrondissait la largeur de chaque chiffre au pixel (écart de 1 px entre « 1 » et « 0 » à 100 px). Le fichier de police est correct ; l'affichage demande maintenant des largeurs exactes (`text-rendering: geometricPrecision`). Le test n'a pas été assoupli.
- GitHub Actions affiche désormais le détail des tests navigateur en échec.

### 2026-12-23 — Phase 4.0 : police Inter (T-103)

**Réalisé**
- Inter 4.1 servie avec l'application, sans service tiers, dans un seul fichier réduit de 344 à 71 Ko, accompagné de sa licence ([DESIGN_SYSTEM.md §2](../design/DESIGN_SYSTEM.md#2-typographie)).
- Police préchargée ; police de repli ajustée pour que le texte bouge le moins possible.

**Vérifié** : police chargée une seule fois, depuis le même domaine ; chiffres tabulaires de même largeur ; accents français et symboles monétaires testés présents (€, £, ₣, ₦, ₵ et d'autres) ; aucun nom réservé dans la licence.

**Reste ouvert** : mise en cache de la police pour le mode hors ligne (T-102 ou phase 4.6, avec la PWA).

### 2026-12-23 — Phase 4.0 : couleurs et thèmes (T-101)

**Réalisé**
- Tous les tokens du design system (couleurs, tailles, rayons, ombres, mouvement) en clair et en sombre, avec Tailwind CSS. Ses couleurs et tailles par défaut sont effacées, sauf l'échelle d'espacement de 4 px, identique à la nôtre.
- Choix Clair, Sombre ou Système, visible sur la page provisoire. Le nouveau thème se révèle depuis le bouton, comme dans la maquette ; le changement est immédiat au clavier et si l'appareil demande moins d'animations.
- Thème appliqué avant le premier affichage, sans flash (NFR-05).

**Vérifié** : FR-63.1 et FR-63.2 testés dans Chrome, y compris sans stockage disponible ; axe sans erreur dans les deux thèmes ; couleurs comparées une à une au tableau du §1.1.

**Restent ouverts**
- Le choix est gardé dans `localStorage` seulement ; IndexedDB deviendra la source de vérité avec T-120.
- La palette des graphiques (§1.2) sera ajoutée avec le premier graphique qui l'utilise (FR-53).
- Le script de thème devra être autorisé par son empreinte dans la politique de sécurité (T-102).

### 2026-12-23 — Logo de l'application

**Réalisé**
- Logo fourni par le Product Owner, affiché sur la page provisoire et utilisé comme icône d'onglet, à la place du carré bleu. Image recadrée et réduite, sans être redessinée ([DESIGN_SYSTEM.md §7](../design/DESIGN_SYSTEM.md#7-iconographie)).

**Vérifié** : lisible dès 16 px sur fond clair et sombre ; chargement testé dans Chrome.

**Restent ouverts** : icônes d'installation de l'application (phase 4.6) ; cohérence avec le nom définitif (T-012).

### 2026-12-23 — Phase 4.0 : socle technique (T-100)

**Réalisé**
- Projet React, TypeScript strict et Vite, avec pnpm. Une seule page provisoire, sans fonctionnalité ni style.
- Traductions français/anglais : fichiers typés, langue et format régional choisis selon le navigateur, pluriels. Une clé absente ou en trop bloque la compilation.
- Contrôles : Biome, Vitest, Testing Library, Playwright avec axe, budget de JavaScript (NFR-01).
- CI GitHub Actions à chaque push sur `main` : lecture seule, actions figées par empreinte, `pnpm audit`, refus des fichiers de npm et Yarn.
- npm et une autre version de Node.js sont refusés, comportement vérifié localement (D-15).
- Icône d'onglet provisoire (carré bleu uni), en attendant l'identité définitive (D-12, T-012).

**Mesuré** : JavaScript initial de 68 Ko gzip, pour une limite de 200 Ko.

**Restent ouverts**
- Choix de la langue dans les paramètres et sa conservation (T-201) ; thèmes et tokens (T-101) ; mise en ligne (T-102) ; police (T-103).
- Dependabot, cité dans ARCHITECTURE §6, n'est pas configuré : ses mises à jour passent par des branches et des Pull Requests, absentes du workflow actuel. À trancher par le PO. `pnpm audit` s'exécute déjà en CI.

### 2026-12-23 — Clôture de la phase 3, début de la phase 4

**Décisions du Product Owner**
- Les entretiens utilisateurs (T-014) sont reportés : ils se feront pendant la phase 4, idéalement avant la phase 4.2.
- La phase 3 est close et le développement commence par le socle (T-100).

### 2026-12-23 — Phase 3 : couleurs, texte anglais et analyse validés (T-022, T-026, T-013)

**Décision du Product Owner**
- La palette des graphiques et les fonds de badges (T-022), le texte anglais de confidentialité (T-026) et l'analyse concurrentielle (T-013) sont validés. Le périmètre du MVP ne change pas.

**Reste ouvert dans la phase 3**
- Entretiens utilisateurs (T-014), par le PO : à faire avant le développement ou à reporter, selon sa décision. La phase 3 n'est pas close et la phase 4 n'est pas commencée.

### 2026-12-23 — Phase 3 : analyse concurrentielle courte (T-013)

**Réalisé**
- [COMPETITIVE_ANALYSIS.md](../product/COMPETITIVE_ANALYSIS.md) : Rocket Money, Bobby, TrackMySubs, Wallos et ReSubs, d'après leurs pages publiques. Conclusion proposée : aucun changement du périmètre du MVP.

**Limites** : aucun produit essayé ; analyse faite après la validation des maquettes, et non avant comme prévu ; page de Subby inaccessible.

**Restent ouverts dans la phase 3** : validation de T-013, T-022 et T-026 ; entretiens utilisateurs (T-014), par le PO.

### 2026-12-23 — Phase 3 : texte anglais de confidentialité (T-026)

**Réalisé**
- Quatre textes proposés en anglais américain, face au français validé, dans [UI_UX_GUIDELINES.md §6](../design/UI_UX_GUIDELINES.md#6-rédaction-microcopie).

**Vérifié** : le français cité est identique à celui de la maquette ; les quatre points exigés par D-14 sont présents dans les deux langues.

**Non fait** : relecture par une personne de langue maternelle anglaise ; relecture juridique.

### 2026-12-23 — Phase 3 : couleurs des graphiques et des badges (T-022)

**Réalisé**
- Palette de six couleurs proposée pour les graphiques, en clair et en sombre ([DESIGN_SYSTEM.md §1.2](../design/DESIGN_SYSTEM.md#12-palette-des-graphiques)). Les barres du MVP gardent la seule couleur principale, comme dans la maquette validée.
- **Défaut corrigé** dans la maquette : en clair, sur une ligne survolée, les badges « Actif » (4,45:1) et « En pause » (4,36:1) passaient sous 4,5:1. Le contrôle précédent n'avait pas couvert le survol. Les fonds de badges sont maintenant opaques.

**Vérifié** par calcul : contrastes des badges sur les trois surfaces de chaque thème ; contraste et séparation de toutes les paires de la palette, en vision normale et en simulation de daltonisme.

**Restent ouverts** : validation de T-022 par le PO ; avis de personnes daltoniennes.

### 2026-12-23 — Phase 3 : critères d'acceptation validés (T-023)

**Décision du Product Owner**
- Les [critères d'acceptation du MVP](../product/ACCEPTANCE_CRITERIA.md) sont validés, avec les sept règles V-1 à V-7. T-023 est terminée.

**Restent ouverts dans la phase 3** : T-022, T-026 (texte anglais) et T-013.

### 2026-12-23 — Phase 3 : critères d'acceptation du MVP (T-023)

**Réalisé**
- [ACCEPTANCE_CRITERIA.md](../product/ACCEPTANCE_CRITERIA.md) : 120 critères numérotés pour les 28 exigences FR obligatoires du MVP et pour l'historique.
- Sept règles qui n'étaient pas décidées y sont **proposées**, sans être approuvées : fusion à l'import, paramètres à l'import, rappel de sauvegarde, contenu du fichier `.ics`, fermeture pendant l'annulation, limites d'un fichier importé, contenu de l'historique.
- Écarts de la maquette par rapport aux règles relevés au §9 du document (jour d'ancrage, date passée, nombres flottants, éléments absents). La maquette n'est pas modifiée.

**Vérifié**
- Par script : chaque exigence FR de priorité M a sa section, et les numéros de critères sont uniques ; les 8 exemples de coûts, les 6 séries de dates, les pourcentages et les déclencheurs `.ics` ont été recalculés séparément et concordent.

**Non vérifié** : import réel d'un fichier `.ics` dans les agendas (à faire dans T-141).

**Restent ouverts**
- Validation de T-023 par le PO ; T-022, T-026 (texte anglais) et T-013.

### 2026-12-23 — Phase 3 : écrans et parcours validés (T-020, T-021)

**Décision du Product Owner**
- Les écrans ajoutés à la [maquette interactive](../design/mockups/index.html) et les cinq [parcours utilisateurs](../design/USER_FLOWS.md) sont validés. T-020 et T-021 sont terminées.
- Le texte français de confidentialité, présent dans la maquette, est validé avec elle (T-026) ; le texte anglais reste à rédiger.

**Non couvert par cette validation**
- Règles de fusion à l'import et fréquence du rappel de sauvegarde (T-023) ; palette des graphiques et fonds de badges (T-022) ; T-013.

### 2026-12-23 — Phase 3 : écrans de la maquette complétés (T-021, T-026)

**Réalisé** dans la [maquette interactive](../design/mockups/index.html), selon la direction visuelle validée
- Première visite, affichée sur le tableau de bord tant qu'aucun abonnement n'existe.
- Import d'une sauvegarde : fichier invalide, aperçu, « Fusionner » ou « Remplacer ». Suppression de toutes les données en deux confirmations. Export vers un agenda.
- Formulaire : fréquence personnalisée, statut et notes, repliés par défaut. Liste : filtre par catégorie. Paramètres : langue, avis, confidentialité (texte français proposé, T-026).
- Coûts calculés en fractions exactes, avec un seul arrondi final (D-08).

**Simulé** : les fichiers ne sont ni lus ni téléchargés, et la version anglaise n'est pas affichée.

**Vérifié dans un navigateur Chromium**
- Aucun débordement horizontal des cinq sections, de la première visite et des panneaux à 320, 375, 768, 1024 et 1440 px.
- Contrastes calculés sur 675 textes, en clair et en sombre : un seul sous 4,5:1 (message de fichier invalide, 4,34), corrigé ; nouvelle valeur calculée supérieure à 4,5.
- Première visite puis premier ajout, fréquence personnalisée et son erreur, import, remplacement, suppression totale. Aucune erreur dans la console.

**Non vérifié** : Firefox, Safari, téléphone réel, lecteur d'écran, audit axe, parcours complet au clavier.

**Restent ouverts**
- Validation des écrans ajoutés (T-021) et des parcours (T-020) par le PO ; règles de fusion et doublons à l'import (T-023) ; texte anglais de confidentialité (T-026) ; T-013 et T-022.

### 2026-12-23 — Phase 3 : direction visuelle validée (T-021)

**Décision du Product Owner**
- Direction visuelle de la maquette validée, avec ses écarts : panneau sombre du total, montant principal agrandi, panneau latéral sur grand écran, boutons de 44 px, fonds de badges et règles de mouvement. [DESIGN_SYSTEM.md](../design/DESIGN_SYSTEM.md) v0.5 les intègre.

**Non couvert par cette validation**
- Parcours utilisateurs (T-020) : toujours à valider. Écrans manquants de T-021 : à compléter. Palette des graphiques et contrôle des fonds de badges : T-022.

### 2026-12-23 — Phase 3 : parcours et première maquette (T-020, T-021)

**Demande du Product Owner**
- Commencer la phase 3, avec un rendu « vraiment joli » et des animations « fluides », « jolies » et « modernes ».

**Réalisé**
- [USER_FLOWS.md](../design/USER_FLOWS.md) : cinq parcours détaillés, avec leurs cas d'erreur et d'abandon.
- [Maquette interactive](../design/mockups/index.html) : tableau de bord, abonnements, détail, ajout et modification, calendrier, statistiques, paramètres ; clair et sombre, mobile et grand écran. Fichier HTML autonome, sans dépendance, avec des données fictives. **Ce n'est pas du code applicatif** : rien n'est enregistré.
- [DESIGN_SYSTEM.md](../design/DESIGN_SYSTEM.md) v0.4 : règles de mouvement révisées (§5) et écarts de la maquette à valider (§10). [UI_UX_GUIDELINES.md §9](../design/UI_UX_GUIDELINES.md#9-anti-patterns-interdits) : règle sur les compteurs de montants précisée en conséquence.

**Vérifié dans un navigateur Chromium**
- Aucun défilement horizontal de page à 320, 375, 768 et 1024 px ; captures relues à 320, 375, 768, 1280 et 1440 px.
- Contrastes calculés sur les textes affichés, en clair et en sombre : un seul sous 4,5:1 (badge « En pause », 4,46), corrigé à 4,65.
- Erreurs du formulaire, ajout, suppression annulée, changement de statut et de suivi, fermeture du panneau par glissement (événements simulés), règles de mouvement réduit (forcées dans la page). Aucune erreur dans la console.

**Non vérifié**
- Firefox, Safari, téléphone réel, lecteur d'écran, audit axe, parcours complet au clavier. La police Inter n'est pas intégrée (T-103) : la maquette l'utilise seulement si elle est installée, sinon la police du système.

**Restent ouverts**
- Validation des parcours et de la direction visuelle par le PO, puis écrans manquants de T-021.
- T-013, T-022, T-023 et T-026. **Aucun développement applicatif commencé**.

### 2026-12-23 — Clôture de la phase 2 (T-010)

**Décision du Product Owner**
- Le PO a demandé de finaliser la phase 2. T-010 est terminée et les documents de référence sont validés. Le design system reste une proposition, à valider avec les maquettes (phase 3).

**Revue du chef de projet**
- Aucun retour de revue finale n'a été reçu à cette date sur les décisions prises par délégation le 2026-12-23. Des remarques éventuelles seront traitées par de nouveaux commits.

**Contrôles avant clôture**
- Les 15 décisions du registre sont approuvées, et aucun choix bloquant pour la phase 3 ne reste ouvert dans les documents.

**Restent ouverts, sans bloquer la phase 3**
- Product Owner : nouveau nom (T-012), entretiens (T-014), activation des protections de `main` (T-016), identité du titulaire des droits (D-13).
- Chef de projet et développeur : analyse concurrentielle (T-013).

**État**
- Phase 3 **non commencée**. **Aucun développement applicatif commencé**.

### 2026-12-23 — Phase 2 : derniers points ouverts (T-010)

**Décisions** (par délégation du Product Owner)
- D-06 : périmètre, tarifs et prestataire du Premium reportés à la phase 6.
- D-11 : anglais américain ; glossaire bilingue de base.
- D-12 : nom à choisir avant la phase 4.6 ; nom affiché géré en un seul point ; identifiants techniques neutres ; périmètre de la vérification fixé.
- D-13 : fichier de notices des licences tierces généré au build.
- D-14 : retours par les tickets GitHub (T-025) ; contenu et emplacement de la mention de confidentialité (T-026).
- Audit : FR-32 en priorité M ; barre de navigation inférieure jusqu'à 1024 px ; token `neutral` ; cinq largeurs de test ; indicateurs de succès reformulés, car non mesurables sans analytics.
- T-013 et T-014 déplacées en phase 3, sans bloquer la clôture de la phase 2. T-016 : réglages choisis, **non activés**. T-204 créée.

**Restent au Product Owner**
- Choix du nouveau nom (T-012), identité du titulaire des droits (D-13), entretiens (T-014), activation des protections de `main` (T-016).

**Reste au chef de projet**
- Revue finale de l'audit et des décisions prises par délégation.

**Reportés à leur tâche**
- Réglages réels de Cloudflare Pages (T-102) ; critères d'acceptation détaillés, dont les règles de fusion à l'import et la fréquence du rappel de sauvegarde (T-023) ; palette des graphiques et variantes « soft » (T-022).

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé**.

### 2026-12-23 — Phase 2 : choix techniques du socle (T-024, T-010)

**Décisions** (par délégation du Product Owner)
- Retenus : Tailwind CSS, Radix UI avec nos propres styles, Lucide, Zod, React Router, `vite-plugin-pwa`, Vitest, Testing Library, Playwright avec axe, Biome.
- Non retenus : shadcn/ui, Recharts, date-fns, ESLint + Prettier. Graphiques, calendrier et dates civiles sont réalisés sans bibliothèque.
- Node.js 26 (LTS) et pnpm 12 ; versions exactes fixées lors de T-100.
- Inter en version variable WOFF2, préchargée, avec police de repli (D-10).
- Budget de NFR-01 confirmé : 200 Ko gzip de JavaScript initial.

**Vérifications**
- Versions publiées, licences et compatibilités déclarées consultées le 2026-12-23 dans le registre npm ; calendrier de support de Node.js consulté le même jour. **Aucune installation ni aucun essai** n'a été fait.

**Documentation**
- [ARCHITECTURE.md §3](../technical/ARCHITECTURE.md#3-analyse-des-technologies-proposées) (et §2, §4, §5, §7, §10.10, §10.15, §11), [REQUIREMENTS.md](../product/REQUIREMENTS.md) (NFR-01), [ROADMAP.md](../product/ROADMAP.md), [DESIGN_SYSTEM.md](../design/DESIGN_SYSTEM.md), [README.md](../../README.md), [TASKS.md](TASKS.md).

**État**
- T-024 terminée ; T-010 **non terminée**. **Aucun développement applicatif commencé**.

### 2026-12-23 — Phase 2 : points techniques de D-05 (T-010)

**Décisions** (par délégation du Product Owner)
- Traductions : fichiers de messages typés, sans bibliothèque ; un dossier par langue, un fichier par fonctionnalité.
- Premier lancement : français ou anglais selon le navigateur, sinon anglais. Le format régional suit la langue, sans réglage séparé au MVP.
- Copie technique de la langue et du thème dans `localStorage` pour éviter un affichage erroné au démarrage ; IndexedDB reste la source de vérité et la suppression totale efface cette copie.
- Langue de repli : anglais.

**Documentation**
- [ARCHITECTURE.md §10.5](../technical/ARCHITECTURE.md#105-d-05--langues-de-lapplication--approuvée), [REQUIREMENTS.md](../product/REQUIREMENTS.md) (§1.1, FR-62, FR-64), [ROADMAP.md](../product/ROADMAP.md), [DESIGN_SYSTEM.md §8](../design/DESIGN_SYSTEM.md#8-thème).

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé**.

### 2026-12-23 — Phase 2 : fin de D-07 (T-010)

**Délégation du Product Owner** (2026-12-23) : le PO a demandé au développeur de prendre lui-même les décisions restantes, en appliquant sa recommandation. Ces décisions portent la mention « par délégation du Product Owner » ; le PO peut revenir sur chacune d'elles.

**Décision** (par délégation)
- La répartition par catégorie (FR-04) et les statistiques (FR-50 à FR-52) ne retiennent que les abonnements actifs et suivis, comme les dépenses estimées (FR-02).

**Documentation**
- [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée) : règle ajoutée ; texte du point 6 aligné sur l'arbitrage C2, sans règle nouvelle ; liste des points marquée arbitrée.
- [REQUIREMENTS.md](../product/REQUIREMENTS.md) : §1, FR-04 et FR-50 à FR-52 précisés.

**État**
- D-07 est entièrement arbitrée. T-010 **non terminée**. **Aucun développement applicatif commencé**.

### 2026-12-23 — Phase 2 : mise à jour de la table ISO 4217 (point 8 de D-08, T-010)

**Décision du Product Owner** (approuvée le 2026-12-23, option A)
- La table est vérifiée manuellement une fois par an, et dès qu'un changement utile est connu, à partir de la liste officielle (SIX). Elle est modifiée dans un commit dédié indiquant la date de la liste consultée.
- Une monnaie retirée de la norme est marquée comme retirée, jamais supprimée : elle n'est plus proposée pour un nouvel abonnement, mais les abonnements existants restent lisibles, comptés dans les totaux et importables.
- Un changement du nombre de décimales n'est jamais appliqué sans traitement prévu pour les montants déjà enregistrés ; il est soumis au Product Owner.

**Précision du point 7**
- Les « anciennes monnaies » exclues sont celles déjà retirées de la norme au moment de la création de la table.

**Documentation**
- [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée) : bloc « Mise à jour de la table ISO 4217 embarquée » ; point technique 8 marqué arbitré ; bloc du point 7 précisé ; renvoi du bloc du point 3 mis à jour.
- [REQUIREMENTS.md §3.3](../product/REQUIREMENTS.md#33-multi-devises) : cas des monnaies retirées ajouté.
- [TASKS.md](TASKS.md) : suivi de T-010.

**État**
- Les points techniques 1 à 8 de D-08 sont arbitrés.
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-23 — Phase 2 : contenu de la table ISO 4217 (point 7 de D-08, T-010)

**Décision du Product Owner** (approuvée le 2026-12-23, option A)
- La table contient toutes les monnaies ayant cours dans la norme, sans les métaux précieux, les unités de compte et de fonds, les codes de test ni les anciennes monnaies.
- Un code absent de la table ne peut pas être saisi ; un import qui en contient un est refusé en entier, avec un message indiquant le code. Un abonnement déjà enregistré avec un tel code est conservé et signalé, mais exclu des totaux.
- Aucun nombre de décimales n'est jamais supposé.

**Documentation**
- [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée) : bloc « Contenu de la table ISO 4217 embarquée » ; point technique 7 marqué arbitré ; renvoi du bloc du point 3 mis à jour.
- [REQUIREMENTS.md §3.3](../product/REQUIREMENTS.md#33-multi-devises) : règle des devises prises en charge ajoutée.
- [TASKS.md](TASKS.md) : suivi de T-010.

**Reste ouvert (D-08)**
- Point 8 (mise à jour de la table).

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-23 — Phase 2 : valeurs non monétaires (point 6 de D-08, T-010)

**Décision du Product Owner** (approuvée le 2026-12-23, option A)
- Les pourcentages de répartition, s'ils sont affichés, sont calculés par devise à partir des montants exacts et arrondis une seule fois à l'entier, séparément, selon Half Even. Une somme légèrement différente de 100 % est acceptée.
- Une part non nulle inférieure à 1 % s'affiche « < 1 % » ; aucun pourcentage n'est affiché si le total est nul.
- `Number` est autorisé uniquement pour dessiner les graphiques.

**Documentation**
- [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée) : bloc « Valeurs non monétaires » ; point technique 6 marqué arbitré.
- [REQUIREMENTS.md §3.3](../product/REQUIREMENTS.md#33-multi-devises) : règle des pourcentages de répartition ajoutée.
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent ouverts (D-08)**
- Points 7 (contenu de la table ISO 4217) et 8 (mise à jour de la table).

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-23 — Phase 2 : taux de change manuels (point 5 de D-08, T-010)

**Décision du Product Owner** (approuvée le 2026-12-23, option A)
- Un taux manuel est conservé exactement tel qu'il est saisi (valeur décimale), puis converti en fraction exacte `BigInt` pour le calcul, sans passage par `Number`.
- La précision maximale d'un taux, le sens de saisie et la structure des données de taux sont reportés à T-200. La conversion manuelle reste exclue du MVP (P2).

**Documentation**
- [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée) : bloc « Taux de change manuels » ; point technique 5 marqué arbitré ; mention « P2, hors MVP » ajoutée à la ligne de cohérence D-04 et au point 5.
- [TASKS.md](TASKS.md) : éléments à définir ajoutés à T-200 ; suivi de T-010.

**Restent ouverts (D-08)**
- Points 6 (valeurs non monétaires), 7 (contenu de la table ISO 4217) et 8 (mise à jour de la table).

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-23 — Phase 2 : harmonisation de REQUIREMENTS §3.3 avec D-08 (T-010)

**Correction** (validée par le Product Owner le 2026-12-23)
- La règle de formatage de REQUIREMENTS §3.3 indiquait « décimales selon la locale », ce qui contredisait les points 3 et 4 de D-08. Elle précise maintenant : symbole et séparateurs selon la locale, nombre de décimales selon la table ISO 4217 embarquée, aucun nouvel arrondi financier.
- Aucune nouvelle décision : seule la formulation est alignée sur les décisions déjà approuvées.

**Documentation**
- [REQUIREMENTS.md §3.3](../product/REQUIREMENTS.md#33-multi-devises) : ligne de formatage corrigée.
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent ouverts (D-08)**
- Points 5 à 8.

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : formatage des montants (point 4 de D-08, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option A)
- Le domaine calcule avec les fractions exactes `BigInt`, applique Half Even uniquement au résultat final, puis transmet à l'interface un entier en unités mineures déjà arrondi.
- L'interface utilise `Intl.NumberFormat` uniquement pour le formatage et la présentation, sans aucun nouvel arrondi financier.

**Documentation**
- [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée) : bloc « Formatage des montants » ; point technique 4 marqué arbitré ; les renvois « point 4, qui reste ouvert » des blocs des points 2 et 3 sont mis à jour (« arbitré le 2026-12-21 »).
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent ouverts (D-08)**
- Points 5 (taux de change manuels), 6 (valeurs non monétaires), 7 (contenu de la table ISO 4217) et 8 (mise à jour de la table).

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : source du nombre de décimales par devise (point 3 de D-08, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option A)
- La source du nombre de décimales par devise est une table ISO 4217 embarquée dans EasyPay ; elle est la référence utilisée par le domaine.
- Cohérente avec les montants stockés en unités mineures entières, les fractions exactes `BigInt` (point 2) et l'arrondi Half Even au seul résultat final ; le formatage reste traité au point 4.

**Documentation**
- [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée) : bloc « Source du nombre de décimales par devise » ; point technique 3 marqué arbitré ; deux précisions non arbitrées ajoutées comme points distincts (7 : contenu de la table et code absent ; 8 : mise à jour de la table).
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent ouverts (D-08)**
- Points 4 à 6 (formatage, taux de change manuels, valeurs non monétaires) et nouveaux points 7 et 8.

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : représentation des valeurs intermédiaires (point 2 de D-08, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option A)
- Les valeurs intermédiaires des calculs financiers sont des fractions exactes en `BigInt` (numérateur entier, dénominateur entier non nul), sans conversion en `Number` pendant les calculs, sans troncature prématurée à la division ; les fractions peuvent être simplifiées.
- Half Even reste appliqué uniquement au résultat final (principe 4 de D-08 et point 1 arbitré).

**Implications documentées**
- Aucune bibliothèque ajoutée (`BigInt` est natif). Conversion explicite de `amountMinor` en `BigInt` à l'entrée des calculs de `domain/` ; modèle de données et montants stockés inchangés ; fractions non stockées. La conversion pour l'affichage relève du point 4, encore ouvert.

**Documentation**
- [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée) : bloc « Représentation des valeurs intermédiaires » ; point technique 2 marqué arbitré.
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent ouverts (D-08)**
- Points 3 à 6 : source du nombre de décimales, formatage, taux de change manuels, valeurs non monétaires.

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : calcul des totaux par devise (point 1 de D-08, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option A)
- Les valeurs exactes des abonnements concernés sont additionnées en conservant la précision intermédiaire ; le résultat final est arrondi une seule fois à l'unité mineure de la devise, selon Half Even.
- Les montants individuels peuvent être arrondis pour l'affichage, mais ne sont jamais réutilisés pour calculer le total. Une légère différence entre la somme des montants affichés et le total affiché est possible et acceptable.
- Cohérent avec les principes 3 et 4 de D-08 (précision intermédiaire conservée, Half Even au résultat final), qui sont inchangés.

**Documentation**
- [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée) : bloc « Calcul des totaux par devise » ; point technique 1 marqué arbitré.
- [REQUIREMENTS.md §3.1](../product/REQUIREMENTS.md#31-normalisation) : règle des totaux par devise ajoutée.
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent ouverts (D-08)**
- Points 2 à 6 : représentation des valeurs intermédiaires, source du nombre de décimales, formatage, taux de change manuels, valeurs non monétaires.

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : valeurs par défaut à la création (point 7 de D-07, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21)
- Lors de la création d'un nouvel abonnement, les valeurs initiales par défaut sont `status = active` et `tracked = true`.

**Documentation**
- [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée) : bloc « Valeurs par défaut à la création » ; point ouvert 7 marqué arbitré.
- [REQUIREMENTS.md §1](../product/REQUIREMENTS.md#1-modèle-de-données-dun-abonnement) : valeur par défaut indiquée pour les champs `status` et `tracked` ; note D-07 mise à jour.
- [TASKS.md](TASKS.md) : suivi de T-010.
- Autres arbitrages de D-07 inchangés.

**Reste ouvert**
- Participation des abonnements en pause ou annulés mais suivis à FR-04 et FR-50 à FR-52 (non couverte par les décisions).

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : filtre par suivi dans la liste (point 5 de D-07, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option B)
- La liste principale affiche par défaut uniquement les abonnements suivis (`tracked = true`). L'utilisateur peut choisir le filtre Suivis, Non suivis ou Tous.
- Les abonnements non suivis restent enregistrés et accessibles ; ils ne sont ni supprimés ni archivés automatiquement.
- **Périmètre** : filtre de la liste et affichage par défaut uniquement. Les règles déjà approuvées (indicateurs, échéances, rappels, compteurs, avancement des dates) sont inchangées. Aucune règle n'est fixée sur la mémorisation du dernier filtre choisi.

**Documentation**
- [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée) : bloc « Filtre par suivi dans la liste (FR-15) » ; point ouvert 5 marqué arbitré.
- [REQUIREMENTS.md](../product/REQUIREMENTS.md) : FR-15 complété (priorité M inchangée) ; note D-07 de §1 mise à jour.
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent à arbitrer**
- D-07 : valeurs par défaut de `status` et `tracked` à la création (point 7).
- Participation des abonnements en pause ou annulés mais suivis à FR-04 et FR-50 à FR-52 (non couverte par les décisions).

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : avancement automatique de la date (point 4 de D-07, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option B)
- L'avancement automatique de `nextRenewalDate` (FR-22) dépend exclusivement du statut réel, et non de `tracked`.
- `active` : la date avance automatiquement lorsqu'elle est dépassée. `paused` et `cancelled` : la date n'avance pas et est conservée. Un abonnement en pause qui redevient actif voit l'avancement reprendre au prochain chargement de l'application si la date est dépassée. Un abonnement actif est concerné, qu'il soit suivi ou non.

**Effets**
- Les autres règles de D-07 (points 1, 2 et 3 arbitrés) sont inchangées. Aucune modification du modèle de données.

**Documentation**
- [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée) : bloc « Avancement automatique de la date (FR-22) » ; point ouvert 4 marqué arbitré.
- [REQUIREMENTS.md](../product/REQUIREMENTS.md) : FR-22 précisé (priorité M inchangée) ; note D-07 de §1 mise à jour.
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent à arbitrer**
- D-07 : filtre par suivi et affichage par défaut dans la liste (point 5) ; valeurs par défaut de `status` et `tracked` à la création (point 7).
- Participation des abonnements en pause ou annulés mais suivis à FR-04 et FR-50 à FR-52 (non couverte par les décisions).

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : compteurs du tableau de bord (point 3 de D-07, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option A)
- Tous les abonnements enregistrés sont comptabilisés dans FR-01, indépendamment de `tracked` : le total inclut tous les abonnements ; les compteurs des actifs, en pause et annulés incluent tous les abonnements du statut correspondant, suivis ou non.
- Les compteurs décrivent l'ensemble des abonnements enregistrés et leur statut réel.

**Documentation**
- [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée) : bloc « Compteurs du tableau de bord (FR-01) », distinct des règles d'inclusion ; point ouvert 3 marqué arbitré.
- [REQUIREMENTS.md](../product/REQUIREMENTS.md) : FR-01 précisé (priorité M inchangée) ; note D-07 de §1 mise à jour.
- [TASKS.md](TASKS.md) : suivi de T-010.
- Règles inchangées : FR-03, FR-30 à FR-32 et FR-40 (actifs et suivis) ; FR-04 et FR-50 à FR-52 (non suivis exclus) ; séparation par devise.

**Restent à arbitrer**
- Participation des abonnements en pause ou annulés mais suivis à FR-04 et FR-50 à FR-52 (non couverte par les décisions).
- D-07 : avancement automatique de `nextRenewalDate` (FR-22) ; filtre par suivi et affichage par défaut dans la liste ; valeurs par défaut de `status` et `tracked` à la création.

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : abonnements non suivis et indicateurs (point 2 de D-07, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option A)
- Les abonnements dont `tracked = false` sont exclus de la répartition des dépenses mensuelles par catégorie (FR-04) et des statistiques FR-50 à FR-52.
- **Périmètre** : participation à ces indicateurs uniquement. Les abonnements non suivis restent conservés dans IndexedDB avec leur historique ; ils peuvent réapparaître si leur suivi est réactivé, sous réserve des autres règles applicables. La règle d'inclusion de FR-03, FR-30 à FR-32 et FR-40 est inchangée ; la séparation par devise (C1) est inchangée.

**Documentation**
- [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée) : ajout de la règle approuvée ; point ouvert 2 marqué arbitré.
- [REQUIREMENTS.md](../product/REQUIREMENTS.md) : note en §1 ; FR-04 et FR-50 à FR-52 précisés (priorités inchangées).
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent à arbitrer (D-07)**
- Compteurs du tableau de bord (FR-01) ; avancement automatique de `nextRenewalDate` (FR-22) ; filtre par suivi et affichage par défaut dans la liste ; valeurs par défaut de `status` et `tracked` à la création.

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : règle d'inclusion des abonnements (D-07, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option A)
- Seuls les abonnements à la fois `status = active` et `tracked = true` sont inclus dans les cinq prochaines échéances (FR-03), le calendrier mensuel et la vue agenda (FR-30, FR-31), l'export `.ics` (FR-32), et les indicateurs de renouvellement imminent et rappels in-app (FR-40).
- Les abonnements en pause, annulés ou non suivis en sont exclus. Aucune donnée n'est supprimée : l'abonnement et son historique sont conservés, et il réapparaît s'il redevient actif et suivi.

**Documentation**
- [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée) : ajout de la « Règle d'inclusion approuvée » ; point ouvert 1 marqué arbitré ; point ouvert 2 réduit à FR-04 et FR-50 à FR-52. La numérotation des points ouverts est conservée.
- [REQUIREMENTS.md](../product/REQUIREMENTS.md) : note de la règle d'inclusion en §1 ; FR-03, FR-30, FR-31, FR-32 et FR-40 précisés (priorités et périmètre inchangés).
- [TASKS.md](TASKS.md) : suivi de T-010.

**Restent à arbitrer (D-07)**
- Abonnements non suivis dans la répartition par catégorie (FR-04) et les statistiques (FR-50 à FR-52).
- Compteurs du tableau de bord (FR-01).
- Avancement automatique de `nextRenewalDate` (FR-22) pour les abonnements en pause ou annulés.
- Filtre par suivi et affichage par défaut des abonnements non suivis dans la liste.
- Valeurs par défaut de `status` et `tracked` à la création.

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : calendrier de l'infrastructure de traduction (D-05, T-010)

**Décision du Product Owner** (approuvée le 2026-12-21, option A)
- L'infrastructure de traduction français/anglais est mise en place **dès la phase 4.0**, avant le développement des fonctionnalités applicatives.
- **Périmètre** : calendrier de mise en place uniquement. La bibliothèque i18n et l'organisation des fichiers ne sont pas choisies (T-024). Les principes et exigences de D-05 sont inchangés. T-201 conserve son périmètre : choix de la langue dans les paramètres, conservation du choix et formats régionaux (FR-64, NFR-12). Chaque fonctionnalité continue de livrer ses textes en français et en anglais.

**Documentation**
- [ARCHITECTURE.md §10.5](../technical/ARCHITECTURE.md#105-d-05--langues-de-lapplication--approuvée) : ajout d'une « Modalité d'application approuvée », distincte des points techniques restant à décider.
- [ROADMAP.md](../product/ROADMAP.md) : infrastructure de traduction ajoutée aux livrables de la phase 4.0 ; le calendrier n'est plus « à arbitrer ».
- [TASKS.md](TASKS.md) : infrastructure de traduction ajoutée au périmètre de T-100 ; T-201 inchangée ; suivi de T-010.

**Restent ouverts**
- Points 1 à 6 de D-05 (§10.5) : bibliothèque i18n (T-024), organisation des fichiers, langue au premier lancement, format régional, mécanisme sans affichage de la mauvaise langue, langue de repli.

**État**
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : modalités d'application de D-09 (T-010)

**Arbitrages approuvés par le Product Owner** (2026-12-21 ; ils précisent l'application de D-09 sans la modifier)
- **Mode de déploiement : intégration Git native de Cloudflare Pages.** Dépôt GitHub connecté à Cloudflare Pages ; `main` comme branche de production ; build et déploiement automatiques par Cloudflare Pages. La CI GitHub Actions reste en place et vérifie les push sur `main` ; les vérifications locales avant commit restent obligatoires. Pas de build par GitHub Actions envoyé ensuite à Cloudflare Pages.
- **Prévisualisations : désactivées.** Aucun déploiement de prévisualisation dans le workflow actuel ; production depuis `main` ; choix réexaminable si le workflow évolue.
- **Reportés** : domaine personnalisé à T-012 (après le choix du nom) ; en-têtes de sécurité, routage SPA, cache PWA et limites de l'offre gratuite à préciser pendant T-102.

**Documentation**
- [ARCHITECTURE.md §10.9](../technical/ARCHITECTURE.md#109-d-09--hébergement--approuvée) : les points 1 et 2 deviennent des modalités approuvées, les points 3 à 5 sont rattachés à T-012 et T-102 ; §3 : la CI GitHub Actions n'est plus présentée comme une simple proposition.
- [ROADMAP.md](../product/ROADMAP.md) : la phase 4.0 prévoit un déploiement de production depuis `main`, sans prévisualisation.
- [TASKS.md](TASKS.md) : T-010, T-012, T-100 et T-102.

**État**
- Aucune configuration Cloudflare réelle, aucun workflow GitHub Actions ni fichier de déploiement créé ; T-102 non commencée.
- T-010 **non terminée**. **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : aucune devise principale au MVP (constat I4 de T-010)

**Décision du Product Owner** (approuvée le 2026-12-21)
- Aucune devise principale dans le MVP : aucun choix de devise principale lors de la première visite ; chaque abonnement possède sa propre devise, choisie par l'utilisateur lors de l'ajout ou de la modification.
- Aucun montant n'est converti automatiquement ; totaux, graphiques, répartitions, classements et comparaisons restent séparés par devise (C1) ; la conversion manuelle reste hors MVP, reportée en P2.

**Documentation**
- [UI_UX_GUIDELINES.md](../design/UI_UX_GUIDELINES.md) : « devise principale » retirée des Paramètres (§2), du parcours de première visite (§3) et du formulaire (§4) ; la note « terme à clarifier » est remplacée par la décision.
- [REQUIREMENTS.md §1](../product/REQUIREMENTS.md#1-modèle-de-données-dun-abonnement) : champ `currency` précisé (devise propre à chaque abonnement, aucune devise principale).
- [TASKS.md](TASKS.md) : suivi de T-010.
- Les mentions de la « devise de référence » (FR-24, D-04) sont conservées : elles concernent la conversion manuelle reportée en P2.

**État**
- Constat I4 levé. T-010 **non terminée**.
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : règle de validation des formulaires (constat I5 de T-010)

**Décision du Product Owner** (approuvée le 2026-12-21)
- La validation intervient à la soumission du formulaire ; les erreurs sont affichées sous les champs concernés ; après une soumission invalide, le focus est placé sur le premier champ en erreur ; les erreurs sont actualisées ou supprimées lorsque l'utilisateur corrige les champs ; le bouton de soumission reste actif ; aucune validation systématique à la perte de focus (`blur`) n'est imposée.

**Documentation**
- [DESIGN_SYSTEM.md §6.2](../design/DESIGN_SYSTEM.md#62-champs-de-formulaire) : la mention « validation à la perte de focus puis à la soumission » est remplacée par la règle approuvée.
- [UI_UX_GUIDELINES.md §4](../design/UI_UX_GUIDELINES.md#4-formulaires) : les deux lignes sur la soumission et le focus sont remplacées par la même règle. Les deux documents se renvoient l'un à l'autre.
- [TASKS.md](TASKS.md) : suivi de T-010.

**État**
- Contradiction I5 levée. T-010 **non terminée**.
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-21 — Phase 2 : lot 1 de corrections documentaires (T-010)

**Réalisé** (documentation uniquement, avec l'autorisation du PO ; aucune décision créée ni modifiée)
- [README.md](../../README.md) : statut en phase 2, français et anglais au MVP, choix techniques séparés en « approuvés » et « proposés ».
- Statut des bibliothèques : [ARCHITECTURE.md §3](../technical/ARCHITECTURE.md#3-analyse-des-technologies-proposées) distingue les choix retenus (D-01, D-02, D-03) des propositions (T-024) ; Zod, Tailwind, shadcn/ui, Radix, Lucide, Recharts, date-fns, Vitest, Playwright, i18n et outillage PWA sont présentés comme propositions dans ARCHITECTURE, DESIGN_SYSTEM, TASKS et README.
- [UI_UX_GUIDELINES.md](../design/UI_UX_GUIDELINES.md) : langue ajoutée aux Paramètres ; « devise principale » signalée comme terme à clarifier par le PO.
- [PROJECT_RULES.md](../../PROJECT_RULES.md) et modèle de PR : contrôle des textes français et anglais ajouté.
- [TASKS.md](TASKS.md) : T-024 reformulée ; ajout de T-025 (canal de retours), T-026 (mention de confidentialité), T-103 (police Inter), T-123 (écran Paramètres), T-171 (compatibilité navigateurs) ; T-100 et T-113 ne présentent plus d'outil comme acquis.
- [ROADMAP.md](../product/ROADMAP.md) : FR-62, FR-63 et FR-65 rattachés à leur phase ; FR-64 et NFR-12 indiqués comme transversaux ; vérification finale étendue à NFR-01 à NFR-12.
- Corrections mineures : correspondance `cancelled` / « résilié » / badge « Annulé » (REQUIREMENTS §1, UI_UX parcours 4) ; valeur sombre de `text-subtle` distinguée de `text-muted` (proposition à confirmer en T-022) ; exemple d'état vide aligné sur FR-05 et D-11 ; règle `domain → rien` clarifiée ; trois risques ajoutés en ARCHITECTURE §11 ; canal de retours présenté comme restant à définir (PRODUCT_VISION §7) ; dates mises à jour.

**Non modifié** (en attente de décision du PO ou de travaux ultérieurs)
- Règle de validation des formulaires, définition de la devise principale, points ouverts de D-05, D-07, D-08 et D-09, conséquences de D-13, formulations de D-04 et du point 6 de D-07, caractère bloquant de T-013 et T-014, T-016, budget de NFR-01, modalités de déploiement de la phase 4.0.

**État**
- T-010 **non terminée**.
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-20 — Phase 2 : compléments à l'audit T-010 (D-06, historique, délai FR-12)

**Points approuvés par le Product Owner**
- **A — Cohérence de D-06** : la phrase des « Conséquences » de §10.6 ne cite plus la suppression logique parmi les éléments du modèle de données ; elle précise qu'il n'y a pas de suppression logique au MVP (arbitrage C2). Le choix et les principes de D-06 sont inchangés.
- **B — Historique et suppression individuelle** : l'historique des prix et des statuts est conservé tant que l'abonnement existe ; sa suppression définitive efface tout son historique associé, sans donnée orpheline. La suppression totale (FR-62) continue d'effacer toutes les données locales.
- **C — Délai d'annulation de FR-12** : 5 secondes ; sans annulation, la suppression devient définitive à l'expiration du délai.

**Documentation**
- [REQUIREMENTS.md](../product/REQUIREMENTS.md) : FR-12 et §1.1.
- [ARCHITECTURE.md](../technical/ARCHITECTURE.md) : §5 (données) et une phrase des « Conséquences » de §10.6. Aucune décision D-01 à D-15 modifiée.
- [TASKS.md](TASKS.md) : T-010 et T-121.
- Aucun critère d'acceptation détaillé n'existe encore (prévu en T-023) : rien d'autre à mettre à jour.

**État**
- T-010 **non terminée** : l'audit documentaire doit encore faire l'objet d'une revue finale.
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-20 — Phase 2 : documentation des arbitrages C1 et C2 de l'audit T-010

**Arbitrages approuvés par le Product Owner**
- **C1 — Gestion des devises** : totaux toujours présentés séparément par devise ; graphiques et répartitions sans mélange de devises ; classements et comparaisons mensuelles/annuelles séparés par devise ; conversion manuelle exclue du MVP et reportée en P2, avec des taux datés lorsqu'elle sera implémentée ; aucune conversion automatique par API dans le périmètre approuvé.
- **C2 — Historique et suppression** : historique des changements de prix et de statut conservé dès le MVP, anciennes valeurs retrouvables ; graphique d'évolution reporté après le MVP ; aucun champ `deletedAt` ni suppression logique au MVP ; suppression annulable temporairement (FR-12) puis effective ; suppression totale (FR-62) avec effacement réel de toutes les données locales, historiques compris.

**Documentation**
- [REQUIREMENTS.md](../product/REQUIREMENTS.md) : nouvelle §1.1 (historique et suppression), FR-04, FR-12, FR-23, FR-24, FR-50 à FR-53, FR-62 et §3.3 (multi-devises).
- [ARCHITECTURE.md](../technical/ARCHITECTURE.md) : §5 (données) et ligne « Taux de change » du §8. Le registre des décisions D-01 à D-15 n'est pas modifié.
- [ROADMAP.md](../product/ROADMAP.md) : phases 4.2 et 4.5, principe 4, nouveau principe 5.
- [TASKS.md](TASKS.md) : T-010, T-120, T-121, T-122, T-130, T-150, T-200 (passée de ⏸ à ⬜, P2), T-202.

**État**
- T-010 **non terminée** : les autres corrections de l'audit attendent la validation du PO et du chef de projet.
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-20 — Phase 2 : approbation de la décision D-15

**Décision**
- **D-15 (gestionnaire de paquets) approuvée officiellement par le Product Owner** le 2026-12-20 : **option B, pnpm**. pnpm est le gestionnaire officiel ; `pnpm-lock.yaml` sera versionné ; installations et scripts (développement, tests, vérifications, build) avec pnpm ; npm et Yarn non utilisés ; versions de Node.js et pnpm à définir et documenter avant le démarrage du développement, sans être fixées par cette décision. Détail : [ARCHITECTURE.md §10.15](../technical/ARCHITECTURE.md#1015-d-15--gestionnaire-de-paquets--approuvée).
- **Toutes les décisions D-01 à D-15 sont désormais approuvées.**

**Documentation**
- ARCHITECTURE (en-tête, ligne D-15, §10.15), TASKS (T-011 passée à ✅, T-100 précisée).
- Corrections documentaires autorisées par le PO : §10.1 (D-09 n'est plus indiquée comme ouverte) et §10.9 point 6 (D-14 n'est plus indiquée comme en attente). Aucune décision modifiée.
- Points signalés comme **propositions à valider** : versions de Node.js et pnpm, protection contre l'usage de npm ou Yarn, mention `npm audit` du §6.

**État**
- **Aucun `package.json` ni `pnpm-lock.yaml`** ; aucune installation ni configuration de Node.js ou de pnpm ; **aucun développement applicatif commencé**.

**Prochaine étape**
- Relecture et validation de fin de phase 2 par le PO et le chef de projet (T-010), avant toute phase 3.

### 2026-12-20 — Phase 2 : approbation de la décision D-14

**Décision**
- **D-14 (analytics) approuvée officiellement par le Product Owner** le 2026-12-20 : **option A, aucun outil d'analytics au MVP**. Aucun outil externe, aucun suivi statistique des visiteurs, aucune collecte comportementale par un tiers (ni Google Analytics, ni Plausible, ni Umami, ni équivalent) ; les données d'abonnement restent dans le stockage local (D-02) ; toute intégration future exigera une nouvelle décision du PO. Les journaux techniques locaux restent permis. Détail : [ARCHITECTURE.md §10.14](../technical/ARCHITECTURE.md#1014-d-14--analytics--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, ligne « Analytics / support » du §8, ligne D-14, §10.14), PRODUCT_VISION §7 (« décision en attente » remplacé), TASKS (T-011).
- Points signalés comme **propositions à valider** : canal de retours utilisateurs, vérification des réglages de l'hébergeur, mention d'absence de suivi.

**État**
- **Aucune bibliothèque d'analytics ajoutée** ; **aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Validation du PO avant de passer à D-15.

### 2026-12-20 — Phase 2 : approbation de la décision D-13

**Décision**
- **D-13 (licence du dépôt) approuvée officiellement par le Product Owner** le 2026-12-20 : **option D, aucune licence pour le moment**. Le dépôt peut rester public ; aucun fichier de licence open source n'est ajouté ; la publication n'autorise ni réutilisation, ni modification, ni redistribution ; tous droits réservés au titulaire des droits d'auteur, sous réserve de la loi et des licences des dépendances, qui conservent les leurs ; une licence pourra être envisagée plus tard sur décision explicite du PO. Cette décision ne protège ni la marque, ni le nom, ni les idées du produit. Détail : [ARCHITECTURE.md §10.13](../technical/ARCHITECTURE.md#1013-d-13--licence-du-dépôt--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, ligne D-13, §10.13), README (section Licence), TASKS (T-011, T-015 passée à ✅).
- Points signalés comme **propositions à valider** : identification du titulaire des droits, notices des licences tierces.

**État**
- **Aucun fichier `LICENSE` créé** ; **aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Validation du PO avant de passer à D-14.

### 2026-12-20 — Phase 2 : approbation de la décision D-12

**Décision**
- **D-12 (nom du produit) approuvée officiellement par le Product Owner** le 2026-12-20 : **option B**, « EasyPay » est abandonné comme nom définitif et reste un **nom de travail provisoire**. Le produit reste un gestionnaire personnel de suivi des abonnements, non un service de paiement. La nouvelle identité devra être distinctive, prononçable à l'international, facile à mémoriser et cohérente avec le produit ; marques et domaines seront vérifiés avant adoption publique ; le nom sera choisi ultérieurement par le PO. Détail : [ARCHITECTURE.md §10.12](../technical/ARCHITECTURE.md#1012-d-12--nom-du-produit--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, ligne D-12, §10.12), README et PRODUCT_VISION §4 (nom présenté comme provisoire), TASKS (T-011, T-012 reformulée).
- Aucun nouveau nom proposé ; dépôt, identifiants techniques et noms de fichiers inchangés.

**État**
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Validation du PO avant de passer à D-13.

### 2026-12-20 — Phase 2 : approbation de la décision D-11

**Décision**
- **D-11 (ton rédactionnel) approuvée officiellement par le Product Owner** le 2026-12-20 : **option A, ton professionnel et formel (« vous »)**. Vouvoiement systématique en français ; ton professionnel, sérieux et accessible ; formulations claires, directes et courtoises ; pas de jargon technique inutile ; cohérence entre français et anglais. Détail et exemples : [ARCHITECTURE.md §10.11](../technical/ARCHITECTURE.md#1011-d-11--ton-rédactionnel--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, ligne D-11, §10.11 avec exemples bilingues), UI_UX_GUIDELINES §6 (« à confirmer — D-11 » remplacé par la décision), TASKS (T-011).
- Points signalés comme **propositions à valider** : variante d'anglais, glossaire bilingue.

**État**
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Validation du PO avant de passer à D-12.

### 2026-12-20 — Phase 2 : approbation de la décision D-10

**Décision**
- **D-10 (police de caractères) approuvée officiellement par le Product Owner** le 2026-12-20 : **option A, Inter auto-hébergée**. Police principale de l'application, aucun chargement depuis un service tiers, licence SIL Open Font License 1.1 respectée et conservée avec les fichiers, typographie cohérente entre thèmes clair et sombre ; détails d'intégration définis à l'implémentation. Détail : [ARCHITECTURE.md §10.10](../technical/ARCHITECTURE.md#1010-d-10--police-de-caractères--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, ligne D-10, §10.10), DESIGN_SYSTEM §2 (statut « proposition » remplacé par « approuvée »), TASKS (T-011).
- Points d'implémentation signalés comme **propositions à valider** : format (variable ou statique), sous-ensemble de caractères, stratégie de chargement et polices de repli, source et emplacement des fichiers.

**État**
- **Aucune police téléchargée** ; **aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Validation du PO avant de passer à D-11.

### 2026-12-20 — Phase 2 : approbation de la décision D-09

**Décision**
- **D-09 (hébergement) approuvée officiellement par le Product Owner** le 2026-12-20 : **option A, Cloudflare Pages** pour le MVP. SPA React + TypeScript + Vite, déploiement continu depuis GitHub sur `main`, CDN Cloudflare, HTTPS obligatoire, domaine personnalisé possible, offre gratuite privilégiée dans le respect de ses limites, aucun backend requis. L'adoption de Cloudflare Pages n'implique aucun autre service Cloudflare. Détail : [ARCHITECTURE.md §10.9](../technical/ARCHITECTURE.md#109-d-09--hébergement--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, schéma §2, ligne Vercel du §3 marquée non retenue, ligne D-09, §10.9), TASKS (T-011, T-102 reformulée).
- Points signalés comme **propositions à valider** : mode de déploiement, prévisualisations, domaine personnalisé, en-têtes et routage SPA, limites de l'offre gratuite, mesure d'audience (D-14).

**État**
- **Aucune configuration réelle de Cloudflare Pages** ; **aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Validation du PO avant de passer à D-10.

### 2026-12-20 — Phase 2 : approbation de la décision D-08

**Décision**
- **D-08 (règles d'arrondi financier) approuvée officiellement par le Product Owner** le 2026-12-20 : **option D**, calculs exacts, précision intermédiaire conservée, arrondi bancaire Half Even au résultat final, à l'unité mineure de chaque devise (ISO 4217, sans supposer deux décimales). Détail : [ARCHITECTURE.md §10.8](../technical/ARCHITECTURE.md#108-d-08--règles-darrondi-financier--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, ligne D-08, §10.8 avec exemples de contrôle), REQUIREMENTS §3.1 (arrondi confirmé), TASKS (T-011).
- Exemples numériques recalculés : l'exemple de référence (9 500 / 114 000 XOF) reste exact, sans arrondi. Montants stockés et modèle de données inchangés.
- Points techniques signalés comme **propositions à valider** : définition du « résultat final » pour un total, représentation des valeurs intermédiaires, source des décimales par devise, formatage sans réarrondi, précision des taux manuels, valeurs non monétaires.

**État**
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Validation du PO avant de passer à D-09.

### 2026-12-20 — Phase 2 : approbation de la décision D-07

**Décision**
- **D-07 (statut et suivi des abonnements) approuvée officiellement par le Product Owner** le 2026-12-20 : **option B**, deux champs distincts et indépendants, `status` (état réel) et `tracked` (choix de suivi). Un abonnement résilié peut rester suivi ; un abonnement actif peut ne plus être suivi ; aucun champ `archived`. Détail : [ARCHITECTURE.md §10.7](../technical/ARCHITECTURE.md#107-d-07--statut-et-suivi-des-abonnements--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, ligne D-07, §10.7), REQUIREMENTS (§1 : rôles de `status` et `tracked`, question ouverte remplacée par la décision), TASKS (T-011).
- Le modèle de données n'est pas modifié : les deux champs existaient déjà.
- Points signalés comme **propositions à valider** : effets du statut et du suivi sur le calendrier, l'export `.ics`, les rappels, les statistiques, les compteurs et l'avancement automatique des dates ; filtre par suivi ; valeurs par défaut.

**État**
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Validation du PO avant de passer à D-08.

### 2026-12-20 — Phase 2 : approbation de la décision D-06

**Décision**
- **D-06 (modèle économique Premium) approuvée officiellement par le Product Owner** le 2026-12-20 : **option C**, MVP entièrement gratuit (aucun paiement, aucun Premium actif, aucune limitation artificielle) ; modèle Premium anticipé, paiement et droits Premium développés seulement après validation du périmètre backend. Détail : [ARCHITECTURE.md §10.6](../technical/ARCHITECTURE.md#106-d-06--modèle-économique-premium--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, §8, ligne D-06, §10.6), REQUIREMENTS (§2.H, modèle économique du MVP), PRODUCT_VISION (§6), TASKS (T-011).
- Restent à décider : périmètre du Premium, tarifs, prestataire de paiement, calendrier de spécification du modèle commercial. Aucune fonctionnalité Premium ni aucun tarif n'est défini.

**État**
- **Aucun développement applicatif commencé** ; aucune dépendance installée ; aucun système de paiement.

**Prochaine étape**
- Validation du PO avant de passer à D-07.

### 2026-12-20 — Phase 2 : approbation de la décision D-05

**Décision**
- **D-05 (langues de l'application) approuvée officiellement par le Product Owner** le 2026-12-20 : **option B, français et anglais dès le MVP**. Langue choisie dans les paramètres et conservée après actualisation ; traductions centralisées ; aucun texte d'interface en dur ; formats régionaux respectés ; ajout futur d'autres langues possible. Détail : [ARCHITECTURE.md §10.5](../technical/ARCHITECTURE.md#105-d-05--langues-de-lapplication--approuvée).

**Documentation**
- ARCHITECTURE (en-tête, ligne D-05, §10.5), REQUIREMENTS (FR-64 passe en priorité **M** ; NFR-12 actualisée), TASKS (T-011, T-201).
- Points techniques signalés comme **propositions à valider** : bibliothèque i18n, organisation des fichiers de traduction, langue au premier lancement, format régional, conservation du choix au démarrage, langue de repli.

**État**
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Validation du PO avant de passer à D-06.

### 2026-12-20 — Phase 2 : mise en cohérence documentaire après D-04

**Corrections** (documentation uniquement, aucune nouvelle décision)
- [REQUIREMENTS.md](../product/REQUIREMENTS.md) FR-24 : la source des taux n'est plus « en attente » ; l'exigence reprend D-04 (conversion facultative, taux manuels datés, estimations, montants d'origine accessibles, aucune API de change au MVP).
- [ARCHITECTURE.md §8](../technical/ARCHITECTURE.md#8-limites-dune-architecture-sans-backend) : la ligne « Taux de change » ne propose plus d'API de change pour le MVP ; des taux automatiques restent une éventualité future, à décider ultérieurement.
- ARCHITECTURE §10.1 et §10.3 : les mentions « Hors périmètre » ne présentent plus D-02, D-03 et D-04 comme ouvertes. Le contenu des décisions est inchangé.

**État**
- D-01 à D-04 approuvées ; D-05 à D-15 en attente.
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

### 2026-12-20 — Phase 2 : approbation de la décision D-04

**Décision**
- **D-04 (gestion des devises) approuvée officiellement par le Product Owner** le 2026-12-20.
- **Choix** : totaux séparés par devise (codes ISO 4217, aucune addition de devises différentes), avec conversion manuelle facultative vers une devise de référence. Les taux sont saisis par l'utilisateur et datés ; les montants convertis sont des estimations et les montants d'origine restent accessibles. Aucune API de change au MVP. Détail : [ARCHITECTURE.md §10.4](../technical/ARCHITECTURE.md#104-d-04--gestion-des-devises--approuvée).

**État**
- Documentation mise à jour (ARCHITECTURE, ce journal, TASKS) par un commit direct sur `main`.
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Poursuivre la phase 2 : trancher D-05 à D-15.

### 2026-12-20 — Phase 2 : approbation de la décision D-03

**Décision**
- **D-03 (gestion de l'état) approuvée officiellement par le Product Owner** le 2026-12-20.
- **Choix** : React natif + Zustand. React (`useState`, `useReducer`) pour les états locaux ; Zustand uniquement pour les états d'interface partagés, lorsque le partage le justifie ; IndexedDB avec Dexie reste la source de vérité des données métier, qui ne sont jamais dupliquées dans Zustand. Détail : [ARCHITECTURE.md §10.3](../technical/ARCHITECTURE.md#103-d-03--gestion-de-létat--approuvée).

**État**
- Documentation mise à jour (ARCHITECTURE, ce journal, TASKS) par un commit direct sur `main`.
- **Aucun développement applicatif commencé** ; aucune dépendance installée ; aucune structure de store définie.

**Prochaine étape**
- Poursuivre la phase 2 : trancher D-04 à D-15.

### 2026-12-20 — Phase 2 : approbation de la décision D-02

**Décision**
- **D-02 (stockage local) approuvée officiellement par le Product Owner** le 2026-12-20.
- **Choix** : IndexedDB avec Dexie. Stockage local au navigateur, sans backend ni synchronisation entre appareils ; export et import restent nécessaires pour la sauvegarde et la restauration. Détail : [ARCHITECTURE.md §10.2](../technical/ARCHITECTURE.md#102-d-02--stockage-local--approuvée).

**État**
- Documentation mise à jour (ARCHITECTURE, ce journal, TASKS) par un commit direct sur `main`.
- **Aucun développement applicatif commencé** ; aucune dépendance installée.

**Prochaine étape**
- Poursuivre la phase 2 : trancher D-03 à D-15.

### 2026-12-17 — Phase 2 : approbation de la décision D-01

**Décision**
- **D-01 (stack front) approuvée officiellement par le Product Owner** : React, TypeScript en mode strict, Vite (SPA). Les principes associés sont les composants réutilisables et la séparation entre interface, logique métier et stockage. Détail : [ARCHITECTURE.md §10.1](../technical/ARCHITECTURE.md#101-d-01--stack-front--approuvée).

**Chronologie Git**
1. PR #2 (clôture de la phase 1) fusionnée dans `main` par le Product Owner (commit de fusion `d865dc8`).
2. Commit `b60788a` (`docs(architecture): approbation de la décision D-01 (stack front)`) créé sur la branche `docs/decision-d01-stack`. La PR prévue pour ce commit n'a pas été créée.
3. Changement de workflow décidé par le Product Owner : abandon des PR pour le travail courant, commits directs sur `main` (un commit par tâche, Conventional Commits, sans réécriture de l'historique).
4. `b60788a` intégré à `main` en avance rapide (« fast-forward »), sans commit de fusion, après vérification du contenu.
5. Commit de mise à jour de ce journal, de TASKS et de l'en-tête d'ARCHITECTURE directement sur `main`.

**Prochaine étape**
- Poursuivre la phase 2 : trancher D-02 à D-15. Aucun développement avant leur validation.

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
9. Mise à jour du titre (« docs: revue et validation du cadrage initial ») et de la description de la PR #1 par le Product Owner.
10. Fusion de la PR #1 dans `main` par le Product Owner le 2026-12-17 à 15:48 UTC. Commit de fusion : `2f062d901daacec3ade64fa07a4c0b3f7e4fe94d`. La PR contenait 3 commits (`7ae9adc`, `0e59eaa`, `2c1dfcc`) et 11 fichiers.
11. Création de la branche `docs/cloture-phase-1` depuis `2f062d9` pour enregistrer la clôture de la phase 1 (ce journal et TASKS), via une nouvelle PR soumise à revue.

**Pull request**
- [PR #1](https://github.com/BriceT05/EasyPay/pull/1) : **fusionnée** dans `main` le 2026-12-17 à 15:48 UTC (commit de fusion `2f062d9`).

**Prochaine étape**
- Phase 2 — Revue et décisions : trancher les décisions D-01 à D-15 (tâches T-010 à T-016 de [TASKS.md](TASKS.md)). Aucun développement avant leur validation.

**Non réalisé (volontairement)**
- Aucun code, aucune dépendance installée, aucun backend, aucun paiement.

**Points en attente**
- 15 décisions (D-01 à D-15) dans [ARCHITECTURE.md §10](../technical/ARCHITECTURE.md#10-registre-des-décisions-techniques), dont le **nom du produit** (D-12) et le **Premium** (D-06).

**Skills consultés** : `engineering:architecture` (format des décisions et compromis), `design:design-system` (structure tokens / composants / états).
