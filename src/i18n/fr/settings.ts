import { plural } from '../plural';
import { common } from './common';

const count = (value: number) =>
  `${value} ${plural('fr', value, { one: 'abonnement', other: 'abonnements' })}`;
const unchanged = "Aucune donnée n'a été modifiée.";

export const settings = {
  title: 'Paramètres',
  theme: { label: 'Thème', light: 'Clair', dark: 'Sombre', system: 'Système' },
  language: 'Langue',
  notice: {
    title: 'Échéances à signaler',
    help: `Les renouvellements proches sont mis en évidence dans l'application. ${common.appName} ne peut pas vous prévenir quand il est fermé.`,
    label: 'Délai',
    days: (value: number) => `${value} ${plural('fr', value, { one: 'jour', other: 'jours' })}`,
    failed: "Le délai n'a pas pu être enregistré. Réessayez.",
  },
  privacy: {
    title: 'Confidentialité',
    help: "Aucun compte, aucune mesure d'audience, aucun suivi. Vos abonnements ne sont pas envoyés à un serveur. Notre hébergeur, Cloudflare, traite les données techniques nécessaires à l'envoi des pages, comme votre adresse IP.",
  },
  feedback: {
    title: 'Votre avis',
    help: "Les messages sont publics, sur GitHub, et demandent un compte GitHub. N'y indiquez aucune information personnelle ou financière.",
    open: 'Donner votre avis',
    newTab: '(nouvel onglet)',
  },
  backup: {
    title: 'Sauvegarde',
    help: 'Vos abonnements sont enregistrés uniquement sur cet appareil. Si vous videz les données du navigateur, ils sont effacés : exportez régulièrement une sauvegarde.',
    export: 'Exporter',
    import: 'Importer',
    exported: 'Sauvegarde exportée',
    exportedWithout: (unreadable: number) =>
      `Sauvegarde exportée, sans ${count(unreadable)} ${plural('fr', unreadable, { one: 'illisible', other: 'illisibles' })}`,
    exportFailed: "La sauvegarde n'a pas pu être créée. Réessayez.",
    reminder:
      'Vos données sont enregistrées uniquement sur cet appareil. Pensez à exporter une sauvegarde.',
    later: 'Plus tard',
  },
  import: {
    title: 'Importer une sauvegarde',
    help: `Choisissez un fichier de sauvegarde ${common.appName}. Vous verrez son contenu avant toute modification.`,
    choose: 'Choisir un fichier',
    errors: {
      invalid: `Ce fichier n'est pas une sauvegarde ${common.appName} valide. ${unchanged}`,
      tooLarge: `Ce fichier dépasse 5 Mo, la taille maximale d'une sauvegarde. ${unchanged}`,
      newer: `Ce fichier vient d'une version plus récente de l'application. Rechargez la page pour la mettre à jour, puis réessayez. ${unchanged}`,
      currency: (codes: string) =>
        `Ce fichier contient une devise inconnue : ${codes}. ${unchanged}`,
    },
    previewTitle: 'Vérifier la sauvegarde',
    found: (value: number) =>
      `${count(value)} ${plural('fr', value, { one: 'trouvé', other: 'trouvés' })}`,
    date: (date: string) => `Sauvegarde du ${date}`,
    list: 'Contenu du fichier',
    mode: 'Que faire des données actuelles ?',
    merge: 'Fusionner',
    replace: 'Remplacer',
    mergeHelp:
      "Les abonnements du fichier s'ajoutent à ceux de cet appareil. Si un abonnement existe des deux côtés, sa version la plus récente est gardée.",
    namesakes: (names: string) =>
      `Un autre abonnement porte déjà ce nom sur cet appareil : ${names}. Les deux seront conservés.`,
    replaceHelp: (value: number) =>
      value === 0
        ? 'Les abonnements du fichier seront enregistrés sur cet appareil.'
        : plural('fr', value, {
            one: 'Votre abonnement actuel et son historique seront effacés, puis remplacés par ceux du fichier.',
            other: `Vos ${value} abonnements actuels et leur historique seront effacés, puis remplacés par ceux du fichier.`,
          }),
    cancel: 'Annuler',
    failed: "La sauvegarde n'a pas pu être importée. Vos données n'ont pas changé. Réessayez.",
    restored: 'Sauvegarde restaurée',
    merged: ({ added, updated }: { added: number; updated: number }) => {
      const addedText = `${count(added)} ${plural('fr', added, { one: 'ajouté', other: 'ajoutés' })}`;
      if (added > 0 && updated > 0) return `${addedText}, ${updated} mis à jour`;
      if (added > 0) return addedText;
      if (updated > 0) return `${count(updated)} mis à jour`;
      return 'Cet appareil était déjà à jour';
    },
  },
  erase: {
    title: 'Supprimer toutes les données',
    help: 'Efface vos abonnements, leur historique et vos paramètres sur cet appareil.',
    open: 'Tout supprimer',
    intro: 'Cette action efface de cet appareil :',
    subscriptions: (value: number) =>
      value === 0 ? "vos abonnements et tout l'historique" : `${count(value)} et tout l'historique`,
    settings: 'vos paramètres, dont la langue et le thème',
    advice: "Si vous souhaitez les conserver, exportez d'abord une sauvegarde.",
    export: 'Exporter une sauvegarde',
    continueWithout: 'Continuer sans exporter',
    continue: 'Continuer',
    confirmTitle: 'Confirmer la suppression',
    confirmHelp:
      'Vos données seront effacées définitivement. Vous ne pourrez pas annuler cette action.',
    keep: 'Conserver mes données',
    confirm: 'Tout supprimer',
    failed: "Vos données n'ont pas pu être supprimées. Réessayez.",
    done: 'Toutes les données ont été supprimées',
  },
};
