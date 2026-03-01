export interface Subtask {
  id: string;
  name: string;
  xpBonus: number;
}

export interface Habit {
  id: string;
  name: string;
  xpValue: number;
  isActive: boolean;
  activeDays: number[];
  createdAt: string;
  sectionId: string;
  sortOrder: number;
  subtasks: Subtask[];
}

export interface DailyLog {
  habits: Record<string, boolean>;
  totalXP: number;
  completed: boolean;
  overrides: Record<string, 'added' | 'removed'>;
  subtasks: Record<string, Record<string, boolean>>;
}

export interface Settings {
  theme: 'light' | 'dark';
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
}

export interface Section {
  id: string;
  name: string;
  sortOrder: number;
  createdAt: string;
}
