/** Enregistre un fichier créé sur l'appareil, sans passer par le réseau. */
export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Certains navigateurs lisent le fichier après le clic.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
