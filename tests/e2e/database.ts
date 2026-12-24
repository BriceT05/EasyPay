import type { Page } from '@playwright/test';

/** Lit ou écrit directement dans IndexedDB, sans passer par le code de l'application. */
export function database(
  page: Page,
  store: string,
  action: { put: object | object[] } | { get: string } | { all: true },
) {
  return page.evaluate(
    ([storeName, request]) =>
      new Promise<unknown>((resolve, reject) => {
        const opening = indexedDB.open('subscription-tracker');
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const db = opening.result;
          const transaction = db.transaction(storeName, 'readwrite');
          const table = transaction.objectStore(storeName);
          const operation =
            'put' in request
              ? [request.put]
                  .flat()
                  .map((item) => table.put(item))
                  .at(-1)
              : 'get' in request
                ? table.get(request.get)
                : table.getAll();
          transaction.oncomplete = () => {
            db.close();
            resolve(operation?.result);
          };
          transaction.onerror = () => reject(transaction.error);
        };
      }),
    [store, action] as const,
  );
}
