import { backupRepository } from '../../data';
import { civilDateOf } from '../../domain/billing/renewal';
import { downloadFile } from '../../lib/download';

/** Télécharge la sauvegarde. Renvoie le nombre d'abonnements illisibles, absents du fichier. */
export async function exportBackup(): Promise<number> {
  const { backup, unreadable } = await backupRepository.create();
  // Le nom du fichier ne contient pas le nom commercial (D-12).
  const name = `subscription-tracker-${civilDateOf(new Date(backup.exportedAt))}.json`;
  downloadFile(name, JSON.stringify(backup, null, 2), 'application/json');
  try {
    await backupRepository.markExported(backup);
  } catch (error) {
    // Le fichier est bien créé ; seul le rappel de sauvegarde sera en avance.
    console.warn("Date d'export non enregistrée.", error);
  }
  return unreadable;
}
