'use client';

import { create } from 'zustand';
import type { Habit, DailyLog, Settings, Section, Subtask } from '@/lib/types';
import { getToday, generateId, isDayComplete, isHabitActiveOnDay, calculateStreak } from '@/lib/utils';

interface UIState {
  activeTab: 'today' | 'calendar';
  editingHabitId: string | null;
  habitModalOpen: boolean;
  sectionModalOpen: boolean;
  celebrationOpen: boolean;
  calendarMonth: number;
  calendarYear: number;
  dayDetailOpen: boolean;
  dayDetailDate: string | null;
  dayDetailPosition: { top: number; left: number } | null;
  modalSubtasks: Subtask[];
}

interface HabitStore {
  // Data
  habits: Habit[];
  dailyLogs: Record<string, DailyLog>;
  settings: Settings;
  sections: Section[];
  loaded: boolean;

  // UI
  ui: UIState;

  // Actions
  loadState: () => Promise<void>;
  setTab: (tab: 'today' | 'calendar') => void;

  // Habit CRUD
  toggleHabit: (id: string) => void;
  toggleDayOverride: (id: string) => void;
  addHabit: () => void;
  editHabit: (id: string) => void;
  saveHabit: (name: string, xp: number, activeDays: number[], sectionId: string, subtasks: Subtask[]) => void;
  deleteHabit: (id: string) => void;
  closeHabitModal: () => void;
  moveHabitToSection: (habitId: string, sectionId: string) => void;

  // Subtask
  toggleSubtask: (habitId: string, subtaskId: string) => void;
  setModalSubtasks: (subtasks: Subtask[]) => void;
  addModalSubtask: () => void;
  removeModalSubtask: (index: number) => void;

  // Section
  openSectionModal: () => void;
  closeSectionModal: () => void;
  addSection: (name: string) => void;
  editSection: (id: string, name: string) => void;
  deleteSection: (id: string) => void;

  // Calendar
  prevMonth: () => void;
  nextMonth: () => void;
  openDayDetail: (date: string, position: { top: number; left: number }) => void;
  closeDayDetail: () => void;

  // Celebration
  closeCelebration: () => void;

  // Theme
  toggleTheme: () => void;

  // Streak
  updateStreak: () => void;
}

function ensureTodayLog(dailyLogs: Record<string, DailyLog>): Record<string, DailyLog> {
  const today = getToday();
  if (!dailyLogs[today]) {
    return {
      ...dailyLogs,
      [today]: { habits: {}, totalXP: 0, completed: false, overrides: {}, subtasks: {} },
    };
  }
  const log = dailyLogs[today];
  if (!log.overrides) log.overrides = {};
  if (!log.subtasks) log.subtasks = {};
  return dailyLogs;
}

async function saveDailyLogToServer(date: string, log: DailyLog) {
  try {
    await fetch(`/api/logs/${date}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(log),
    });
  } catch (e) {
    console.error('Failed to save daily log:', e);
  }
}

async function saveHabitToServer(habit: Habit, isNew: boolean) {
  try {
    if (isNew) {
      await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(habit),
      });
    } else {
      await fetch(`/api/habits/${habit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(habit),
      });
    }
  } catch (e) {
    console.error('Failed to save habit:', e);
  }
}

async function saveSettingsToServer(partial: Partial<Settings>) {
  try {
    await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial),
    });
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

async function saveSectionToServer(section: Section) {
  try {
    await fetch('/api/sections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(section),
    });
  } catch (e) {
    console.error('Failed to save section:', e);
  }
}

export const useHabitStore = create<HabitStore>((set, get) => ({
  habits: [],
  dailyLogs: {},
  settings: { theme: 'light', currentStreak: 0, bestStreak: 0, lastCompletedDate: null },
  sections: [],
  loaded: false,

  ui: {
    activeTab: 'today',
    editingHabitId: null,
    habitModalOpen: false,
    sectionModalOpen: false,
    celebrationOpen: false,
    calendarMonth: new Date().getMonth(),
    calendarYear: new Date().getFullYear(),
    dayDetailOpen: false,
    dayDetailDate: null,
    dayDetailPosition: null,
    modalSubtasks: [],
  },

  loadState: async () => {
    try {
      // Migrate localStorage data to DB if present
      const lsHabits = localStorage.getItem('habitGrid_habits');
      const lsLogs = localStorage.getItem('habitGrid_logs');
      const lsSettings = localStorage.getItem('habitGrid_settings');
      const lsSections = localStorage.getItem('habitGrid_sections');

      if (lsHabits || lsLogs || lsSettings || lsSections) {
        try {
          const payload: Record<string, unknown> = {};
          if (lsHabits) payload.habits = JSON.parse(lsHabits);
          if (lsLogs) payload.dailyLogs = JSON.parse(lsLogs);
          if (lsSettings) payload.settings = JSON.parse(lsSettings);
          if (lsSections) payload.sections = JSON.parse(lsSections);

          const migrateRes = await fetch('/api/migrate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          if (migrateRes.ok) {
            localStorage.removeItem('habitGrid_habits');
            localStorage.removeItem('habitGrid_logs');
            localStorage.removeItem('habitGrid_settings');
            localStorage.removeItem('habitGrid_sections');
            console.log('Migrated localStorage data to DB and cleared localStorage');
          }
        } catch (migErr) {
          console.error('localStorage migration failed:', migErr);
        }
      }

      const res = await fetch('/api/state');
      const data = await res.json();

      // Patch habits missing fields
      const habits = (data.habits || []).map((h: Habit) => ({
        ...h,
        sectionId: h.sectionId || 'sec_anytime',
        sortOrder: h.sortOrder ?? 0,
        subtasks: h.subtasks || [],
      }));

      let dailyLogs = data.dailyLogs || {};
      dailyLogs = ensureTodayLog(dailyLogs);

      set({
        habits,
        dailyLogs,
        settings: data.settings || get().settings,
        sections: data.sections || [],
        loaded: true,
      });
    } catch (e) {
      console.error('Failed to load state:', e);
      set({ loaded: true });
    }
  },

  setTab: (tab) => set(s => ({ ui: { ...s.ui, activeTab: tab } })),

  toggleHabit: (id) => {
    const state = get();
    const today = getToday();
    const logs = { ...state.dailyLogs };

    if (!logs[today]) {
      logs[today] = { habits: {}, totalXP: 0, completed: false, overrides: {}, subtasks: {} };
    }

    const todayLog = { ...logs[today], habits: { ...logs[today].habits } };
    const wasComplete = isDayComplete(today, state.habits, logs);

    todayLog.habits[id] = !todayLog.habits[id];
    logs[today] = todayLog;

    const isComplete = isDayComplete(today, state.habits, logs);
    const showCelebration = !wasComplete && isComplete;

    set({
      dailyLogs: logs,
      ui: showCelebration ? { ...state.ui, celebrationOpen: true } : state.ui,
    });

    saveDailyLogToServer(today, todayLog);

    if (showCelebration) {
      get().updateStreak();
    }
  },

  toggleDayOverride: (id) => {
    const state = get();
    const today = getToday();
    const logs = { ...state.dailyLogs };

    if (!logs[today]) {
      logs[today] = { habits: {}, totalXP: 0, completed: false, overrides: {}, subtasks: {} };
    }

    const todayLog = {
      ...logs[today],
      habits: { ...logs[today].habits },
      overrides: { ...(logs[today].overrides || {}) },
    };

    const habit = state.habits.find(h => h.id === id);
    if (!habit) return;

    const isScheduled = isHabitActiveOnDay(habit, today);
    const currentOverride = todayLog.overrides[id];

    if (currentOverride) {
      delete todayLog.overrides[id];
      if (currentOverride === 'added') {
        delete todayLog.habits[id];
      }
    } else if (isScheduled) {
      todayLog.overrides[id] = 'removed';
      delete todayLog.habits[id];
    } else {
      todayLog.overrides[id] = 'added';
    }

    logs[today] = todayLog;
    set({ dailyLogs: logs });
    saveDailyLogToServer(today, todayLog);
  },

  addHabit: () => {
    set(s => ({
      ui: {
        ...s.ui,
        editingHabitId: null,
        habitModalOpen: true,
        modalSubtasks: [],
      },
    }));
  },

  editHabit: (id) => {
    const habit = get().habits.find(h => h.id === id);
    if (!habit) return;
    set(s => ({
      ui: {
        ...s.ui,
        editingHabitId: id,
        habitModalOpen: true,
        modalSubtasks: (habit.subtasks || []).map(st => ({ ...st })),
      },
    }));
  },

  saveHabit: (name, xp, activeDays, sectionId, subtasks) => {
    const state = get();
    const editingId = state.ui.editingHabitId;

    if (editingId) {
      const habits = state.habits.map(h => {
        if (h.id !== editingId) return h;
        const updated = { ...h, name, xpValue: xp, activeDays, sectionId, subtasks };
        saveHabitToServer(updated, false);
        return updated;
      });
      set(s => ({
        habits,
        ui: { ...s.ui, habitModalOpen: false, editingHabitId: null, modalSubtasks: [] },
      }));
    } else {
      const newHabit: Habit = {
        id: generateId('h_'),
        name,
        xpValue: xp,
        isActive: true,
        activeDays,
        createdAt: new Date().toISOString(),
        sectionId,
        sortOrder: 0,
        subtasks,
      };
      saveHabitToServer(newHabit, true);
      set(s => ({
        habits: [...s.habits, newHabit],
        ui: { ...s.ui, habitModalOpen: false, editingHabitId: null, modalSubtasks: [] },
      }));
    }
  },

  deleteHabit: (id) => {
    const habits = get().habits.map(h =>
      h.id === id ? { ...h, isActive: false } : h
    );
    const habit = habits.find(h => h.id === id);
    if (habit) saveHabitToServer(habit, false);
    set({ habits });
  },

  closeHabitModal: () => {
    set(s => ({
      ui: { ...s.ui, habitModalOpen: false, editingHabitId: null, modalSubtasks: [] },
    }));
  },

  moveHabitToSection: (habitId, sectionId) => {
    const habits = get().habits.map(h =>
      h.id === habitId ? { ...h, sectionId } : h
    );
    const habit = habits.find(h => h.id === habitId);
    if (habit) saveHabitToServer(habit, false);
    set({ habits });
  },

  toggleSubtask: (habitId, subtaskId) => {
    const state = get();
    const today = getToday();
    const logs = { ...state.dailyLogs };

    if (!logs[today]) {
      logs[today] = { habits: {}, totalXP: 0, completed: false, overrides: {}, subtasks: {} };
    }

    const todayLog = {
      ...logs[today],
      subtasks: { ...(logs[today].subtasks || {}) },
    };

    if (!todayLog.subtasks[habitId]) {
      todayLog.subtasks[habitId] = {};
    }
    todayLog.subtasks[habitId] = { ...todayLog.subtasks[habitId] };
    todayLog.subtasks[habitId][subtaskId] = !todayLog.subtasks[habitId][subtaskId];

    logs[today] = todayLog;
    set({ dailyLogs: logs });
    saveDailyLogToServer(today, todayLog);
  },

  setModalSubtasks: (subtasks) => {
    set(s => ({ ui: { ...s.ui, modalSubtasks: subtasks } }));
  },

  addModalSubtask: () => {
    set(s => ({
      ui: {
        ...s.ui,
        modalSubtasks: [
          ...s.ui.modalSubtasks,
          { id: generateId('st_'), name: '', xpBonus: 5 },
        ],
      },
    }));
  },

  removeModalSubtask: (index) => {
    set(s => ({
      ui: {
        ...s.ui,
        modalSubtasks: s.ui.modalSubtasks.filter((_, i) => i !== index),
      },
    }));
  },

  openSectionModal: () => set(s => ({ ui: { ...s.ui, sectionModalOpen: true } })),

  closeSectionModal: () => set(s => ({ ui: { ...s.ui, sectionModalOpen: false } })),

  addSection: (name) => {
    const state = get();
    const maxOrder = state.sections.reduce((max, s) => Math.max(max, s.sortOrder), -1);
    const newSection: Section = {
      id: 'sec_' + Date.now().toString(36),
      name,
      sortOrder: maxOrder + 1,
      createdAt: new Date().toISOString(),
    };
    saveSectionToServer(newSection);
    set({ sections: [...state.sections, newSection] });
  },

  editSection: (id, name) => {
    const sections = get().sections.map(s =>
      s.id === id ? { ...s, name } : s
    );
    set({ sections });
    fetch(`/api/sections/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    }).catch(console.error);
  },

  deleteSection: (id) => {
    const state = get();
    if (state.sections.length <= 1) return;

    const sections = state.sections.filter(s => s.id !== id);
    const fallbackId = sections.find(s => s.id === 'sec_anytime')?.id || sections[0].id;
    const habits = state.habits.map(h =>
      h.sectionId === id ? { ...h, sectionId: fallbackId } : h
    );

    set({ sections, habits });
    fetch(`/api/sections/${id}`, { method: 'DELETE' }).catch(console.error);
  },

  prevMonth: () => {
    set(s => {
      let month = s.ui.calendarMonth - 1;
      let year = s.ui.calendarYear;
      if (month < 0) { month = 11; year--; }
      return { ui: { ...s.ui, calendarMonth: month, calendarYear: year } };
    });
  },

  nextMonth: () => {
    set(s => {
      let month = s.ui.calendarMonth + 1;
      let year = s.ui.calendarYear;
      if (month > 11) { month = 0; year++; }
      return { ui: { ...s.ui, calendarMonth: month, calendarYear: year } };
    });
  },

  openDayDetail: (date, position) => {
    set(s => ({
      ui: { ...s.ui, dayDetailOpen: true, dayDetailDate: date, dayDetailPosition: position },
    }));
  },

  closeDayDetail: () => {
    set(s => ({
      ui: { ...s.ui, dayDetailOpen: false, dayDetailDate: null, dayDetailPosition: null },
    }));
  },

  closeCelebration: () => set(s => ({ ui: { ...s.ui, celebrationOpen: false } })),

  toggleTheme: () => {
    const state = get();
    const newTheme = state.settings.theme === 'dark' ? 'light' : 'dark';
    set({ settings: { ...state.settings, theme: newTheme } });
    saveSettingsToServer({ theme: newTheme });
  },

  updateStreak: () => {
    const state = get();
    const { currentStreak } = calculateStreak(state.habits, state.dailyLogs);
    const bestStreak = Math.max(currentStreak, state.settings.bestStreak);

    set({
      settings: { ...state.settings, currentStreak, bestStreak },
    });
    saveSettingsToServer({ currentStreak, bestStreak });
  },
}));
