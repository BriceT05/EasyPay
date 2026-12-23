import { common } from './common';
import { settings } from './settings';
import { subscriptions } from './subscriptions';

export const fr = { common, settings, subscriptions };

/** Le français sert de référence : une clé absente d'une autre langue bloque la compilation. */
export type Messages = typeof fr;
