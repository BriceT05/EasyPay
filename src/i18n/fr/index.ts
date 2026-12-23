import { common } from './common';
import { settings } from './settings';

export const fr = { common, settings };

/** Le français sert de référence : une clé absente d'une autre langue bloque la compilation. */
export type Messages = typeof fr;
