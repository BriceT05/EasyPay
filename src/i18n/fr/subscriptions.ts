import type { BillingCycle } from '../../domain/subscription/schema';
import { plural } from '../plural';

const units = {
  day: { one: 'jour', other: 'jours' },
  week: { one: 'semaine', other: 'semaines' },
  month: { one: 'mois', other: 'mois' },
  year: { one: 'an', other: 'ans' },
};
const every = (unit: BillingCycle['unit']): string => (unit === 'week' ? 'Toutes les' : 'Tous les');

export const subscriptions = {
  title: 'Abonnements',
  add: 'Ajouter',
  addLong: 'Ajouter un abonnement',
  addFirst: 'Ajouter un premier abonnement',
  empty: "Vous n'avez encore aucun abonnement.",
  noMatch: 'Aucun abonnement ne correspond à votre recherche.',
  loadFailed:
    "Vos abonnements ne peuvent pas être lus. Vérifiez que votre navigateur autorise l'enregistrement de données pour ce site, puis rechargez la page.",
  unreadable: (count: number) =>
    plural('fr', count, {
      one: "1 abonnement est illisible et n'apparaît pas dans la liste. Il n'a pas été supprimé.",
      other: `${count} abonnements sont illisibles et n'apparaissent pas dans la liste. Ils n'ont pas été supprimés.`,
    }),
  count: (counts: { total: number; active: number; paused: number; cancelled: number }) => {
    const { total, active, paused, cancelled } = counts;
    return `${total} ${plural('fr', total, { one: 'abonnement', other: 'abonnements' })} : ${active} ${plural('fr', active, { one: 'actif', other: 'actifs' })}, ${paused} en pause, ${cancelled} ${plural('fr', cancelled, { one: 'annulé', other: 'annulés' })}`;
  },
  search: 'Rechercher par nom',
  tracking: { label: 'Suivi', tracked: 'Suivis', untracked: 'Non suivis', all: 'Tous' },
  statusFilter: {
    label: 'Statut',
    all: 'Tous les statuts',
    active: 'Actifs',
    paused: 'En pause',
    cancelled: 'Annulés',
  },
  categoryFilter: { label: 'Catégorie', all: 'Catégories' },
  sort: {
    label: 'Trier',
    date: 'Trier par date',
    name: 'Trier par nom',
    amount: 'Trier par montant',
  },
  status: { label: 'Statut', active: 'Actif', paused: 'En pause', cancelled: 'Annulé' },
  notTracked: 'Non suivi',
  categories: {
    streaming: 'Streaming',
    music: 'Musique',
    software: 'Logiciels',
    cloud: 'Cloud',
    productivity: 'Productivité',
    games: 'Jeux',
    news: 'Actualités',
    education: 'Éducation',
    health: 'Santé/Sport',
    other: 'Autre',
  },
  cycle: ({ unit, interval }: BillingCycle) => {
    if (interval === 1) return `par ${units[unit].one}`;
    if (unit === 'month' && interval === 3) return 'par trimestre';
    return `${every(unit).toLowerCase()} ${interval} ${units[unit].other}`;
  },
  unknownCurrency: (code: string) => `Devise inconnue (${code})`,
  saveFailed: "Le changement n'a pas pu être enregistré. Réessayez.",
  detail: {
    track: 'Suivre cet abonnement',
    trackHelp: "Compté dans vos totaux et vos échéances s'il est actif.",
    monthly: 'Coût mensuel estimé',
    annual: 'Coût annuel estimé',
    next: 'Prochaine échéance',
    category: 'Catégorie',
    notes: 'Notes',
    convention: 'Estimation sur la base de 365 jours ou 52 semaines par an.',
    edit: 'Modifier',
    remove: 'Supprimer',
    confirm: (name: string) => `Supprimer ${name} ? Son historique sera aussi effacé.`,
    removeNamed: (name: string) => `Supprimer ${name}`,
    keep: 'Conserver',
  },
  form: {
    edit: (name: string) => `Modifier ${name}`,
    name: 'Nom',
    amount: 'Prix',
    currency: 'Devise',
    cycle: 'Cycle de facturation',
    presets: { month: 'Mensuel', quarter: 'Trimestriel', year: 'Annuel', week: 'Hebdo' },
    custom: 'Autre fréquence',
    every,
    unit: 'Unité',
    units: { day: 'jours', week: 'semaines', month: 'mois', year: 'ans' },
    date: 'Prochaine échéance',
    category: 'Catégorie',
    more: 'Statut et notes',
    notes: 'Notes (facultatif)',
    perYear: (amount: string) => `Soit ${amount} par an.`,
    perMonth: (amount: string) => `Soit environ ${amount} par mois.`,
    submitAdd: "Ajouter l'abonnement",
    submitEdit: 'Enregistrer',
    failed:
      "L'abonnement n'a pas pu être enregistré. Votre saisie est conservée : réessayez dans un instant.",
    errors: {
      name: "Saisissez le nom de l'abonnement.",
      amount: 'Saisissez un montant supérieur à zéro, par exemple 1250.',
      tooLarge: 'Ce montant est trop élevé. Saisissez un montant plus petit.',
      unknownCurrency: 'Choisissez une devise de la liste.',
      decimals: (count: number) =>
        count === 0
          ? 'Cette devise ne prend pas de décimales.'
          : `Saisissez au plus ${count} ${plural('fr', count, { one: 'décimale', other: 'décimales' })} pour cette devise.`,
      interval: 'Saisissez un nombre entier supérieur à zéro.',
      date: "Choisissez une date à partir d'aujourd'hui.",
    },
  },
  toast: {
    added: (name: string) => `${name} ajouté`,
    updated: (name: string) => `${name} modifié`,
    removed: (name: string) => `${name} supprimé`,
    undoFailed: (name: string) => `${name} n'a pas pu être rétabli.`,
  },
};
