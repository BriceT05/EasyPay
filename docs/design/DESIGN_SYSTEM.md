# Design system — Ritmelia

> Statut : **v0.6 — direction visuelle validée par le Product Owner le 2026-12-23** sur la [maquette interactive](mockups/index.html), règles de mouvement comprises (§5). La police est approuvée (D-10). Palette des graphiques et fonds de badges validés le 2026-12-23 (§1.1 et §1.2, T-022)
> Dernière mise à jour : 2026-12-23
> Documents liés : [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md) · [ARCHITECTURE.md](../technical/ARCHITECTURE.md)

## 0. Principes

1. **Chaque élément a une fonction.** Pas de décoration gratuite : pas de dégradés de fond, pas de glassmorphism, pas d'illustration générique. Les animations sont soignées et fluides, et chacune montre un changement (§5).
2. **Les chiffres sont le contenu principal.** La typographie des montants (chiffres tabulaires, alignement, hiérarchie) prime sur tout le reste.
3. **Un seul système, deux thèmes.** Les composants ne référencent que des **tokens sémantiques** (`--color-surface`, jamais `#FFFFFF`). Changer de thème = changer les valeurs des tokens, rien d'autre.
4. **Sobriété assumée.** Une couleur d'accent, utilisée avec parcimonie pour l'action principale et l'état sélectionné.
5. **Accessible par construction.** Les contrastes ci-dessous sont calculés (formule WCAG 2.x), pas estimés.

## 1. Couleurs

### 1.1 Tokens sémantiques

Valeurs proposées. Les ratios de contraste ont été **calculés** le 2026-12-17 avec la formule de luminance relative WCAG.

| Token | Usage | Clair | Sombre |
|---|---|---|---|
| `bg` | Fond de l'application | `#F7F8FA` | `#0B1220` (bleu nuit) |
| `surface` | Cartes, panneaux, modales | `#FFFFFF` | `#121B2E` |
| `surface-raised` | Menus, popovers, survol de ligne | `#FFFFFF` + ombre | `#18233A` |
| `hover` | Survol, élément sélectionné de la navigation, fond des choix segmentés | `#EEF1F6` | `#18233A` |
| `segment` | Option choisie d'un choix segmenté | `#FFFFFF` | `#2A3857` |
| `border` | Séparateurs, contours décoratifs | `#E4E7EC` | `#243049` |
| `border-strong` | Contour des champs de formulaire (≥ 3:1 requis) | `#7D8799` (3,62:1) | `#5E6C8C` (3,27:1) |
| `text` | Texte principal | `#101828` (16,70:1 sur bg) | `#E6EAF2` (14,25:1 sur surface) |
| `text-muted` | Texte secondaire, libellés | `#475467` (7,69:1) | `#9AA4B8` (6,85:1) |
| `text-subtle` | Métadonnées, aide | `#667085` (4,97:1 surface / 4,68:1 bg) | `#8590A6` (5,35:1 surface / 5,83:1 bg) |
| `primary` | Action principale, lien, sélection | `#2563EB` (5,17:1) | `#6B96FF` (6,08:1) |
| `on-primary` | Texte sur `primary` | `#FFFFFF` (5,17:1) | `#0B1220` (6,63:1) |
| `accent` | Accent secondaire (graphiques, badge Premium futur) | `#6D28D9` (7,10:1) | `#A594F9` (6,71:1) |
| `success` | Actif, réussite | `#067647` (5,69:1) | `#4ADE80` (9,86:1) |
| `warning` | Échéance proche, en pause | `#B54708` (5,43:1) | `#FBBF24` (10,29:1) |
| `danger` | Erreur, suppression | `#D92D20` (4,83:1) | `#F87171` (6,21:1) |
| `neutral` | Badges « Annulé » et « Non suivi » | `#475467` (7,69:1) | `#9AA4B8` (6,85:1) |
| `focus-ring` | Anneau de focus | `primary` 2 px + décalage 2 px | `primary` 2 px + décalage 2 px |

Ratios mesurés sur `surface` sauf mention contraire. Tous les textes atteignent ≥ 4,5:1 (AA). La valeur sombre de `text-subtle` a été distinguée de `text-muted` le 2026-12-21 (ratio calculé avec la même formule ; 4,88:1 sur `surface-raised`).

Notes :

- `hover` et `segment` viennent de la maquette validée ; ils ont été ajoutés à ce tableau le 2026-12-23 (T-101).
- `border` (1,47:1 clair / 1,85:1 sombre) est **réservé aux séparateurs décoratifs** ; un champ de formulaire utilise toujours `border-strong` (WCAG 1.4.11).
- En sombre, `primary` est éclairci et le texte posé dessus devient foncé : c'est volontaire pour conserver le contraste.
- Les couleurs sémantiques ne portent **jamais seules** une information : elles sont toujours accompagnées d'un texte ou d'une icône (daltonisme).
- Variantes « fond doux » (`success-soft`, etc., pour badges) : couleur du badge à 9 % sur la surface (7 % pour `En pause`, 10 % pour `Annulé`), comme dans la maquette validée. Ce mélange est **opaque** : il se fait avec `surface`, jamais avec la transparence. Le contraste reste ainsi le même sur une ligne survolée. Ratios calculés le 2026-12-23 (T-022) : `Actif` 5,01 en clair et 8,27 en sombre ; `En pause` 4,91 et 9,04 ; `Annulé` 6,61 et 5,82 ; message d'erreur (`danger` à 4 %) 4,55 et 5,93. `Non suivi`, sans fond, vaut au moins 6,25 sur toutes les surfaces.

### 1.2 Palette des graphiques

Six couleurs catégorielles, dans un ordre fixe. Valeurs validées par le Product Owner le 2026-12-23 (T-022).

| Ordre | Teinte | Clair | Sombre |
|---|---|---|---|
| 1 | Bleu (`primary`) | `#2563EB` | `#6B96FF` |
| 2 | Brun orangé | `#7D4007` | `#B45018` |
| 3 | Sarcelle | `#1B9A94` | `#118568` |
| 4 | Rose | `#BA126F` | `#D973B0` |
| 5 | Violet | `#7106B2` | `#823CED` |
| 6 | Ocre | `#B08020` | `#AE9D32` |
| — | « Autres » | `neutral` | `neutral` |

- **Barres du MVP** (FR-04, FR-50) : une seule couleur, `primary`, comme dans la maquette validée. Le nom écrit identifie déjà la catégorie ; la longueur porte la valeur.
- **Emploi de la palette** : seulement quand la couleur identifie une série, par exemple le futur graphique d'évolution (FR-53). Au-delà de six séries, les suivantes sont regroupées dans « Autres ».
- **Une catégorie garde sa couleur** quand un filtre ou un tri change ; la couleur ne suit jamais le rang.
- **Jamais la couleur seule** : une légende ou une étiquette accompagne toujours la série. Les textes utilisent les couleurs de texte, pas celles de la palette.
- **Contrôles** : contraste d'au moins 3:1 avec `surface` et `bg` ; toutes les paires, pas seulement les voisines, restent distinctes en vision normale et en simulation des daltonismes rouge, vert et bleu. L'écart le plus faible est de 9,1 pour le rouge et le vert (minimum visé : 8) et de 7,8 pour le bleu, un daltonisme rare. Une simulation ne remplace pas l'avis de personnes concernées.

## 2. Typographie

| Élément | Proposition |
|---|---|
| Police | **Inter**, auto-hébergée — **approuvée** (D-10, 2026-12-20, [ARCHITECTURE.md §10.10](../technical/ARCHITECTURE.md#1010-d-10--police-de-caractères--approuvée)) ; licence SIL OFL 1.1 conservée avec les fichiers ; version variable en WOFF2. Raisons : excellente lisibilité aux petites tailles, chiffres tabulaires (`font-variant-numeric: tabular-nums`), large couverture de langues. Alternative non retenue : pile système (zéro téléchargement). |
| Chiffres | Toujours `tabular-nums` pour les montants et les dates. |

**Fichiers** (T-103, 2026-12-23), dans `src/assets/fonts/inter/` :

- `inter-variable.woff2` (71 Ko) : Inter 4.1, tirée de `docs/font-files/InterVariable.woff2` du dépôt officiel `rsms/inter`, étiquette `v4.1` (SHA-256 `693b77d4f32ee9b8bfc995589b5fad5e99adf2832738661f5402f9978429a8e3`), puis réduite avec fonttools : graisses 400 à 600, taille optique fixée à 14, latin, latin étendu et symboles monétaires.
- `LICENSE.txt` : licence SIL OFL 1.1 d'origine. Elle ne déclare aucun nom réservé : la version réduite peut garder le nom « Inter ». Les mentions de droits et de licence sont aussi conservées dans le fichier de police.
- La police de repli (Arial) est mise aux proportions d'Inter, pour limiter le décalage du texte pendant le chargement. Sur un appareil sans Arial, `system-ui` prend le relais, sans cet ajustement.

Échelle (rem, base 16 px) :

| Token | Taille / interligne | Graisse | Usage |
|---|---|---|---|
| `display` | 3,5 sur grand écran, 2,625 sur mobile, 2,25 sous 375 px / 1,1 (relatif) | 600 | Montant principal du tableau de bord |
| `h1` | 1,5 / 2 | 600 | Titre de page |
| `h2` | 1,125 / 1,5 | 600 | Titre de section, de carte |
| `body` | 1 / 1,5 | 400 | Texte courant, champs (16 px minimum sur mobile pour éviter le zoom iOS) |
| `body-sm` | 0,875 / 1,25 | 400 / 500 | Tableaux, libellés |
| `caption` | 0,75 / 1 | 500 | Métadonnées, axes de graphiques |

Pas plus de 3 graisses (400, 500, 600). Pas de texte en capitales sur plus de 2 mots.

## 3. Espacements et mise en page

- Échelle sur base **4 px** : `0, 1 (4), 2 (8), 3 (12), 4 (16), 5 (20), 6 (24), 8 (32), 10 (40), 12 (48), 16 (64)`.
- Gouttière de page : 16 px mobile, 24 px tablette, 32 px desktop.
- Largeur de contenu max : 1200 px.
- Points de rupture : `sm 640`, `md 768`, `lg 1024`, `xl 1280`.
- Navigation : barre inférieure (4 entrées max) sur mobile et tablette (sous `lg`, 1024 px), barre latérale sur `lg+`.

## 4. Bordures, rayons, ombres

| Token | Valeur | Usage |
|---|---|---|
| `radius-sm` | 6 px | Badges, cases |
| `radius-md` | 8 px | Boutons, champs |
| `radius-lg` | 12 px | Cartes |
| `radius-xl` | 20 px (18 px sur mobile pour le panneau du total) | Panneau du total, haut des panneaux bas |
| `border-width` | 1 px | Partout |
| `shadow-sm` | `0 1px 2px rgb(16 24 40 / 0.06)` | Cartes en clair |
| `shadow-md` | `0 4px 12px rgb(16 24 40 / 0.10)` | Menus, popovers |
| `shadow-lg` | `0 12px 32px rgb(16 24 40 / 0.16)` | Modales |

En sombre, l'élévation est exprimée par une **surface plus claire** (`surface-raised`) plutôt que par l'ombre, peu visible sur fond foncé.

## 5. Mouvement

> Révisé le 2026-12-23 : le Product Owner demande des animations « fluides », « jolies » et « modernes ». Valeurs validées avec la [maquette](mockups/index.html) le même jour.

**Règle** : une animation répond à une action ou montre ce qui a changé. Une seule séquence se joue sans action : la mise en place de la ligne de temps à l'ouverture.

| Token | Valeur | Usage |
|---|---|---|
| `ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entrées, réponses à une action |
| `ease-move` | `cubic-bezier(0.77, 0, 0.175, 1)` | Changement de thème |
| `ease-sheet` | `cubic-bezier(0.32, 0.72, 0, 1)` | Panneaux |
| `press` | 160 ms | Pression, survol, couleurs |
| `base` | 260 ms | Choix segmentés, changement de section, fermeture d'un panneau |
| `panel` | 420 ms | Ouverture d'un panneau, changement de devise |
| `data` | 520 à 620 ms | Chiffres, barres et ligne de temps qui changent de valeur |

| Élément | Comportement |
|---|---|
| Montants | Les chiffres défilent vers leur nouvelle valeur quand l'utilisateur la fait changer. Jamais de compteur qui part de zéro au chargement. |
| Ligne de temps, barres | Se déplacent de l'ancienne valeur à la nouvelle. |
| Liste | Les lignes glissent vers leur nouvelle place après un tri ou un filtre. Pas d'animation pendant la saisie d'une recherche. |
| Sections | Léger glissement dans le sens de la navigation ; immédiat au clavier. |
| Panneau | Entre par la droite sur grand écran, par le bas sur mobile, où il se ferme aussi en le faisant glisser. |
| Notification | Entre et sort par le bas ; un anneau montre les 5 secondes d'annulation. |
| Thème | Le nouveau thème se révèle depuis le bouton utilisé. |

- Animer surtout `transform` et `opacity`. Jamais de courbe `ease-in` ni de `transition: all`.
- Une animation ne bloque jamais une action.
- `prefers-reduced-motion: reduce` : tous les déplacements sont supprimés, les changements deviennent immédiats.
- Réalisé en CSS et avec les API du navigateur, **sans bibliothèque d'animation**. Un navigateur sans View Transitions change de section et de thème immédiatement.

## 6. Composants

Les composants s'appuient sur des primitives accessibles **restylées avec nos tokens** : l'apparence par défaut de la bibliothèque n'est pas conservée telle quelle. **Choix** (T-024, 2026-12-23) : Radix UI directement, sans shadcn/ui, et éléments HTML natifs quand ils suffisent — voir [ARCHITECTURE.md §3](../technical/ARCHITECTURE.md#3-analyse-des-technologies-proposées).

### 6.1 Bouton

| Variante | Usage |
|---|---|
| `primary` | Une seule action principale par écran (ex. « Ajouter »). |
| `secondary` | Actions de soutien (« Exporter »). |
| `ghost` | Actions tertiaires, barres d'outils. |
| `danger` | Suppression, uniquement dans un contexte de confirmation. |

Tailles : `sm` 32 px, `md` 44 px (défaut), `lg` 48 px. Cible tactile minimale 44 × 44 px sur mobile (zone cliquable étendue si besoin).
États : défaut, survol, pressé, focus (anneau visible), désactivé (avec raison explicite à proximité si possible), chargement (libellé conservé + indicateur, bouton non cliquable).
Bouton icône seul : `aria-label` obligatoire + infobulle.

### 6.2 Champs de formulaire

- Libellé visible **au-dessus** du champ (pas de placeholder comme libellé).
- Texte d'aide sous le champ ; erreur sous le champ en `danger` + icône, reliée par `aria-describedby`, `aria-invalid="true"`.
- Montant : champ texte avec `inputmode="decimal"`, saisie tolérante (« 5 000 », « 5000 », « 12,99 », « 12.99 »), devise sélectionnable à côté.
- Date : champ de date natif du navigateur (sélecteur accessible + saisie clavier).
- **Règle de validation** (approuvée par le Product Owner le 2026-12-21 ; même règle dans [UI_UX_GUIDELINES.md §4](UI_UX_GUIDELINES.md#4-formulaires)) :

   1. La validation intervient à la soumission du formulaire.
   2. Les erreurs sont affichées directement sous les champs concernés.
   3. Après une soumission invalide, le focus est automatiquement placé sur le premier champ en erreur.
   4. Les erreurs sont actualisées ou supprimées lorsque l'utilisateur corrige les champs concernés.
   5. Le bouton de soumission reste actif.
   6. Aucune validation systématique à la perte de focus (`blur`) n'est imposée.

### 6.3 Carte

Conteneur `surface`, `radius-lg`, `border`, padding 16/24 px. Une carte = **une information ou une action cohérente**. Pas de grille de cartes identiques quand un tableau ou une liste est plus lisible.

**Panneau du total** (tableau de bord) : seul élément à fond sombre dans les deux thèmes, rayon `radius-xl`. Il réunit le total estimé par devise, le choix mois / an et la ligne de temps des 30 prochains jours.

### 6.4 Tableau / liste d'abonnements

- Desktop : tableau (nom + catégorie, montant, cycle, prochaine échéance, statut, actions). Montants alignés à droite, chiffres tabulaires.
- Mobile : liste de lignes (pas un tableau compressé) : nom, montant normalisé, échéance.
- En-têtes de tri accessibles (`aria-sort`).

### 6.5 Modale / panneau

- Desktop : panneau latéral droit (460 px) pour le détail et les formulaires.
- Mobile : panneau bas, qui se ferme aussi en le faisant glisser.
- Focus piégé, fermeture par Échap, retour du focus à l'élément déclencheur, titre relié par `aria-labelledby`.
- Les confirmations destructives nomment l'objet (« Supprimer Netflix ? »).

### 6.6 Notifications (toasts) et messages

| Type | Composant | Règle |
|---|---|---|
| Confirmation d'action | Toast (bas d'écran) | 5 s, action « Annuler » si réversible, `role="status"`. |
| Erreur bloquante | Message en ligne | Reste affiché tant que le problème existe, `role="alert"`. |
| Information contextuelle | Bandeau en ligne | Ex. limites des rappels, rappel de sauvegarde. |

### 6.7 Badges de statut

`Actif` (success), `En pause` (warning), `Annulé` (neutral, barré non utilisé), `Non suivi` (neutral, contour seul). Toujours texte + couleur.

### 6.8 États de chargement

Les données étant locales, le chargement est en général < 100 ms : **pas de squelette affiché avant 300 ms** (évite le clignotement). Squelettes reproduisant la forme réelle du contenu, sans animation « shimmer » si `prefers-reduced-motion`.

### 6.9 États vides

Chaque état vide contient : une phrase qui explique, **une** action principale. Pas d'illustration générique.
Ex. : « Vous n'avez encore aucun abonnement. Ajoutez votre premier abonnement pour suivre vos dépenses. » → [Ajouter un premier abonnement] (texte de l'exemple de D-11, [ARCHITECTURE.md §10.11](../technical/ARCHITECTURE.md#1011-d-11--ton-rédactionnel--approuvée) ; action de FR-05).

### 6.10 Messages d'erreur

Format : **ce qui s'est passé + comment corriger**, sans jargon technique ni faute à l'utilisateur.
Ex. : « Le montant doit être supérieur à 0. » / « Ce fichier n'est pas une sauvegarde Ritmelia valide. Aucune donnée n'a été modifiée. »

### 6.11 Graphiques

- Toujours un titre, une légende lisible, et une **alternative textuelle** (tableau de données accessible ou résumé).
- Pas de graphique 3D, pas de camembert au-delà de 5 parts (préférer barres horizontales).
- Montants formatés avec la devise.
- Réalisés en HTML, CSS et SVG, sans bibliothèque ; barres horizontales par défaut (T-024).

## 7. Iconographie

Une seule bibliothèque : **Lucide** (retenue, T-024). Trait 1,5–2 px, tailles 16/20/24 px. Pas de logos de marques tiers dans le MVP (droits d'usage) — utiliser l'initiale du service sur pastille neutre.

### Logo

Portefeuille bleu fourni par le Product Owner le 2026-12-23. À sa demande, le « e » blanc est devenu un « r » le 2026-12-24, pour Ritmelia ; le reste du dessin est inchangé.

| Fichier | Usage |
|---|---|
| [`logo.png`](logo.png) (921 × 771 px, fond transparent) | Original, d'où viennent les autres fichiers |
| `src/assets/logo.webp` (136 × 114 px, quatre fois la taille affichée, fond transparent) | Interface, en clair comme en sombre |
| `public/favicon.png` (96 × 96 px) | Icône d'onglet |
| `public/icon-192.png`, `public/icon-512.png` (fond transparent) | Application installée |
| `public/icon-maskable-512.png` (fond blanc, marges de sécurité) | Application installée sur Android, découpée selon la forme du téléphone |
| `public/apple-touch-icon.png` (180 × 180 px, fond blanc) | Écran d'accueil des iPhone et iPad |

- Le logo est la seule image de l'interface à comporter un dégradé ; le principe du §0 (pas de dégradé de fond) ne change pas.
- Ne pas le recolorer, le déformer ni l'animer. Placé à côté du nom, il est décoratif (`alt=""`).

## 8. Thème

- Trois choix : Clair, Sombre, Système (défaut).
- Le choix est appliqué avant le premier rendu (script inline minimal dans `index.html`) pour éviter le flash. Le script lit une copie technique du choix dans `localStorage` ; IndexedDB reste la source de vérité ([ARCHITECTURE.md §10.5](../technical/ARCHITECTURE.md#105-d-05--langues-de-lapplication--approuvée), point 5).
- Implémentation : variables CSS sur `:root` et `[data-theme="dark"]`. Tailwind CSS (retenu, T-024) est configuré pour lire ces variables.
- Code : `src/styles/tokens.css` (toutes les valeurs ; celles de Tailwind par défaut sont effacées), `src/lib/theme.ts` et le script de `index.html`, qui utilisent la même clé `subscription-tracker:theme`.
- Le choix est enregistré dans IndexedDB, qui fait foi ; `src/app/startup.ts` corrige la copie de `localStorage` en cas d'écart (T-120).

## 9. Gouvernance

- Toute nouvelle couleur, taille ou espacement passe par un token documenté ici.
- Valeurs « en dur » dans les composants interdites (règle de lint à mettre en place si possible).
- Version de ce document incrémentée à chaque changement de token.
