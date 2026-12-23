import { calendar } from './calendar';
import { common } from './common';
import { dashboard } from './dashboard';
import { settings } from './settings';
import { subscriptions } from './subscriptions';

export const fr = { calendar, common, dashboard, settings, subscriptions };

/** Le français sert de référence : une clé absente d'une autre langue bloque la compilation. */
export type Messages = typeof fr;
