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

export interface HabitInsight {
  name: string;
  rate: number;
  completed: number;
  scheduled: number;
}

export interface MonthData {
  label: string;
  avg: number;
  daysWithData: number;
}

export interface AllTimeStats {
  bestStreak: number;
  greenDays: number;
  perfectDays: number;
}

export interface AppState {
  habits: Habit[];
  dailyLogs: Record<string, DailyLog>;
  settings: Settings;
  sections: Section[];
}
