/**
 * Hors ligne (NFR-06). Une nouvelle version se télécharge en arrière-plan, puis s'applique au
 * chargement suivant : elle ne recharge jamais la page pendant une saisie.
 */
export async function startServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const { serviceWorker } = navigator;

  const waiting = (await serviceWorker.getRegistration())?.waiting;
  if (waiting) {
    // La page vient de s'ouvrir avec l'ancienne version : rien n'est encore saisi. Mais Chrome peut
    // attendre 30 s avant d'activer la nouvelle : dès la première action, on ne recharge plus.
    const used = new AbortController();
    const { signal } = used;
    serviceWorker.addEventListener('controllerchange', () => location.reload(), {
      once: true,
      signal,
    });
    for (const type of ['click', 'keydown', 'input']) {
      addEventListener(type, () => used.abort(), { capture: true, signal });
    }
    waiting.postMessage({ type: 'SKIP_WAITING' });
    return;
  }

  await serviceWorker.register('/sw.js');
  // Une application installée peut rester ouverte longtemps : elle cherche alors une mise à jour.
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return;
    // Sans réseau, la vérification échoue ; la prochaine réussira.
    await (await serviceWorker.getRegistration())?.update().catch(() => {});
  });
}
