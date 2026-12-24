/**
 * Demande au navigateur de ne pas effacer les données pour libérer de la place. Il peut refuser :
 * la sauvegarde reste nécessaire (ARCHITECTURE §8).
 */
export async function requestPersistentStorage() {
  try {
    if (await navigator.storage.persisted()) return;
    await navigator.storage.persist();
  } catch (error) {
    // Absent des navigateurs anciens et hors d'une connexion sécurisée.
    console.warn('Demande de stockage durable impossible.', error);
  }
}
