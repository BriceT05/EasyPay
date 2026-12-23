import { plural } from '../plural';

export const calendar = {
  title: 'Calendrier',
  view: { label: 'Affichage', month: 'Mois', agenda: 'Agenda' },
  previousMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  summary: (count: number, month: string) =>
    count === 0
      ? `Aucun renouvellement à venir en ${month}`
      : `${count} ${plural('fr', count, { one: 'renouvellement', other: 'renouvellements' })} à venir en ${month}`,
  empty: 'Rien de prévu ce mois-ci.',
  day: (date: string, count: number) =>
    `${date}, ${count} ${plural('fr', count, { one: 'renouvellement', other: 'renouvellements' })}`,
};
