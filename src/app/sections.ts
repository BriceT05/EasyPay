/** Sections de l'application. L'ordre donne le sens du glissement entre elles. */
export const sections = {
  dashboard: { path: '/', order: 0 },
  subscriptions: { path: '/subscriptions', order: 1 },
  calendar: { path: '/calendar', order: 2 },
  statistics: { path: '/statistics', order: 3 },
  settings: { path: '/settings', order: 4 },
} as const;

export type SectionId = keyof typeof sections;

export const sectionAt = (pathname: string) =>
  (Object.keys(sections) as SectionId[]).find((id) => sections[id].path === pathname);
