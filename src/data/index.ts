import { createBackupRepository } from './backup-repository';
import { AppDatabase } from './database';
import { createSettingsRepository } from './settings-repository';
import { createSubscriptionRepository } from './subscription-repository';

const db = new AppDatabase();

export const settingsRepository = createSettingsRepository(db);
export const subscriptionRepository = createSubscriptionRepository(db);
export const backupRepository = createBackupRepository(db, subscriptionRepository);
