import { plural } from '../plural';

export const dashboard = {
  title: 'Tableau de bord',
  /** Libellé de la barre du bas, où la place manque. */
  shortTitle: 'Accueil',
  welcome: {
    title: (appName: string) => `Bienvenue dans ${appName}`,
    lead: 'Vos abonnements, leurs échéances et leur coût, au même endroit.',
    privacy: "Vos données restent sur cet appareil. Aucun compte n'est nécessaire.",
  },
  spending: 'Dépense estimée',
  convention: 'Estimation sur la base de 52 semaines et 365 jours par an.',
  period: { label: 'Période', month: 'Par mois', year: 'Par an' },
  totals: 'Total par devise',
  noneCounted: 'Aucun abonnement actif et suivi pour le moment.',
  unknownCurrencies: 'Aucun total : la devise de vos abonnements est inconnue.',
  timeline: 'Échéances des 30 prochains jours',
  timelineToday: 'Auj.',
  timelineEmpty: 'Aucun prélèvement dans les 30 prochains jours.',
  upcoming: 'Prochains renouvellements',
  noUpcoming: 'Aucun renouvellement à venir.',
  inDays: (days: number) => {
    if (days === 0) return "aujourd'hui";
    if (days === 1) return 'demain';
    return `dans ${days} ${plural('fr', days, { one: 'jour', other: 'jours' })}`;
  },
  breakdown: (currency: string) => `Répartition par mois, en ${currency}`,
  lessThan: (percent: string) => `< ${percent}`,
};
