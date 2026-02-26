import type { Habit, Section } from './types';

export const CONFIG = {
  GREEN_THRESHOLD: 80,
  YELLOW_THRESHOLD: 50,
} as const;

export const DEFAULT_HABITS: Omit<Habit, 'createdAt'>[] = [
  {
    id: 'h_apstats',
    name: 'AP Stats – 15 min Khan Academy',
    xpValue: 15,
    isActive: true,
    activeDays: [0, 1, 2, 3, 5, 6],
    sectionId: 'sec_anytime',
    sortOrder: 0,
    subtasks: [],
  },
  {
    id: 'h_appsych',
    name: 'AP Psych – Read 5 pages + 5 bullets',
    xpValue: 20,
    isActive: true,
    activeDays: [1, 2, 5],
    sectionId: 'sec_anytime',
    sortOrder: 0,
    subtasks: [],
  },
  {
    id: 'h_leads',
    name: 'Business Lead Research – 1 potential client',
    xpValue: 25,
    isActive: true,
    activeDays: [0, 1, 2, 3, 4, 5, 6],
    sectionId: 'sec_anytime',
    sortOrder: 0,
    subtasks: [],
  },
  {
    id: 'h_nophone_morning',
    name: 'No Phone Before School',
    xpValue: 20,
    isActive: true,
    activeDays: [0, 1, 2, 3, 4, 5, 6],
    sectionId: 'sec_anytime',
    sortOrder: 0,
    subtasks: [],
  },
  {
    id: 'h_noscrolling',
    name: 'No Scrolling After School (30 min buffer)',
    xpValue: 15,
    isActive: true,
    activeDays: [0, 1, 2, 3, 4, 5, 6],
    sectionId: 'sec_anytime',
    sortOrder: 0,
    subtasks: [],
  },
  {
    id: 'h_movement',
    name: 'Minimum Movement – walks or 10 min exercise',
    xpValue: 10,
    isActive: true,
    activeDays: [0, 1, 2, 3, 4, 5, 6],
    sectionId: 'sec_anytime',
    sortOrder: 0,
    subtasks: [],
  },
  {
    id: 'h_phoneoff',
    name: 'Phone Off at 9:00 PM (weekends: 9:30 PM)',
    xpValue: 15,
    isActive: true,
    activeDays: [0, 1, 2, 3, 4, 5, 6],
    sectionId: 'sec_anytime',
    sortOrder: 0,
    subtasks: [],
  },
];

export const DEFAULT_SECTIONS: Omit<Section, 'createdAt'>[] = [
  { id: 'sec_morning', name: 'Morning', sortOrder: 0 },
  { id: 'sec_afternoon', name: 'Afternoon', sortOrder: 1 },
  { id: 'sec_evening', name: 'Evening', sortOrder: 2 },
  { id: 'sec_anytime', name: 'Anytime', sortOrder: 3 },
];
