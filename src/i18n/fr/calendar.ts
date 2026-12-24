import { plural } from '../plural';
import { common } from './common';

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
  export: {
    open: 'Exporter vers un agenda',
    invitation: `Pour être prévenu même quand ${common.appName} est fermé, ajoutez vos échéances à votre agenda habituel.`,
    content: (count: number) => {
      if (count === 0) return "Aucun abonnement actif et suivi : il n'y a rien à exporter.";
      const owner = plural('fr', count, {
        one: 'votre abonnement actif et suivi',
        other: `vos ${count} abonnements actifs et suivis`,
      });
      return `${common.appName} prépare un fichier .ics avec les échéances de ${owner}, sur les 12 prochains mois.`;
    },
    compatibility: "Il s'importe dans Google Agenda, Calendrier d'Apple et Outlook.",
    alarm: (notice: string) =>
      `Il demande un rappel à 9 h, ${notice} avant chaque échéance. Certains agendas appliquent plutôt leurs propres réglages.`,
    static: 'Il ne se met pas à jour tout seul : exportez-le à nouveau après un changement.',
    download: 'Télécharger le fichier',
    done: 'Fichier téléchargé. Importez-le dans votre agenda.',
  },
};
