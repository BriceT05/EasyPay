import { z } from 'zod';

/** Une échéance est signalée quand elle tombe dans ce nombre de jours, ou moins (FR-40). */
export const noticePeriods = [1, 3, 7] as const;
export const noticeDaysSchema = z.literal(noticePeriods);
export type NoticeDays = z.infer<typeof noticeDaysSchema>;
export const DEFAULT_NOTICE_DAYS: NoticeDays = 3;

export const isDueSoon = (daysLeft: number, noticeDays: NoticeDays) => daysLeft <= noticeDays;
