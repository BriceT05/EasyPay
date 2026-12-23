/** Sections de l'application. L'ordre donne le sens du glissement entre elles. */
export const sections = {
  subscriptions: { path: '/subscriptions', order: 1 },
  settings: { path: '/settings', order: 4 },
} as const;

export type SectionId = keyof typeof sections;
