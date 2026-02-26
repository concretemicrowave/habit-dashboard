import type { Habit, DailyLog, HabitInsight, MonthData, AllTimeStats } from './types';
import { CONFIG } from './constants';

// ==========================================
// ID GENERATION
// ==========================================
export function generateId(prefix = 'h_'): string {
  return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ==========================================
// DATE UTILITIES
// ==========================================
export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getToday(): string {
  return toLocalDateString(new Date());
}

export function formatDate(date: string): string {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(date: string): string {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getDayName(date: string): string {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });
}

export function getMonthName(date: string): string {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long' });
}

export function getDayOfWeek(date: string): number {
  return new Date(date + 'T12:00:00').getDay();
}

export function getWeekDates(): string[] {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    dates.push(toLocalDateString(date));
  }
  return dates;
}

export function getLast7Days(): string[] {
  const dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    dates.push(toLocalDateString(date));
  }
  return dates;
}

export function getMonthDates(): string[] {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const dates: string[] = [];
  for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
    dates.push(toLocalDateString(d));
  }
  return dates;
}

// ==========================================
// HABIT CHECKING
// ==========================================
export function isHabitActiveOnDay(habit: Habit, date: string): boolean {
  const dayOfWeek = getDayOfWeek(date);
  return habit.activeDays?.includes(dayOfWeek) ?? false;
}

export function isHabitEffectiveOnDate(
  habit: Habit,
  date: string,
  dailyLogs: Record<string, DailyLog>
): boolean {
  const log = dailyLogs[date];
  if (log?.overrides) {
    if (log.overrides[habit.id] === 'added') return true;
    if (log.overrides[habit.id] === 'removed') return false;
  }
  return isHabitActiveOnDay(habit, date);
}

export function getActiveHabitsForDate(
  date: string,
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): Habit[] {
  return habits.filter(h => {
    if (!h.isActive) return false;
    if (h.createdAt && date < h.createdAt.slice(0, 10)) return false;
    return isHabitEffectiveOnDate(h, date, dailyLogs);
  });
}

export function getDayScheduleText(activeDays: number[]): string {
  if (!activeDays || activeDays.length === 0) return 'No days';
  if (activeDays.length === 7) return 'Every day';

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekdays = [1, 2, 3, 4, 5];

  if (weekdays.every(d => activeDays.includes(d)) && !activeDays.includes(0) && !activeDays.includes(6)) {
    return 'Weekdays';
  }

  return activeDays
    .sort((a, b) => (a === 0 ? 7 : a) - (b === 0 ? 7 : b))
    .map(d => dayNames[d])
    .join(', ');
}

// ==========================================
// XP CALCULATIONS
// ==========================================
export function calculateDailyXP(
  date: string,
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): number {
  const log = dailyLogs[date];
  if (!log) return 0;

  let xp = 0;
  const activeHabits = getActiveHabitsForDate(date, habits, dailyLogs);
  activeHabits.forEach(habit => {
    if (log.habits[habit.id]) {
      xp += habit.xpValue;
      if (habit.subtasks?.length > 0 && log.subtasks?.[habit.id]) {
        habit.subtasks.forEach(st => {
          if (log.subtasks[habit.id][st.id]) {
            xp += st.xpBonus;
          }
        });
      }
    }
  });
  return xp;
}

export function getTotalPossibleXPForDate(
  date: string,
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): number {
  const activeHabits = getActiveHabitsForDate(date, habits, dailyLogs);
  return activeHabits.reduce((sum, h) => sum + h.xpValue, 0);
}

export function getDayPercent(
  date: string,
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): number {
  const total = getTotalPossibleXPForDate(date, habits, dailyLogs);
  if (total === 0) return 0;
  return Math.round((calculateDailyXP(date, habits, dailyLogs) / total) * 100);
}

export function getDayStatus(
  date: string,
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): 'perfect' | 'green' | 'yellow' | 'none' | 'future' {
  const today = getToday();
  if (date > today) return 'future';

  const percent = getDayPercent(date, habits, dailyLogs);
  if (percent === 100) return 'perfect';
  if (percent >= CONFIG.GREEN_THRESHOLD) return 'green';
  if (percent >= CONFIG.YELLOW_THRESHOLD) return 'yellow';
  return 'none';
}

export function calculateWeeklyXP(
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): number {
  const weekDates = getWeekDates();
  return weekDates.reduce((sum, date) => sum + calculateDailyXP(date, habits, dailyLogs), 0);
}

export function calculateMonthlyXP(
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): number {
  const monthDates = getMonthDates();
  return monthDates.reduce((sum, date) => sum + calculateDailyXP(date, habits, dailyLogs), 0);
}

export function getCompletedCount(
  date: string,
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): number {
  const log = dailyLogs[date];
  if (!log) return 0;

  const activeHabits = getActiveHabitsForDate(date, habits, dailyLogs);
  return activeHabits.filter(h => log.habits[h.id]).length;
}

export function isDayComplete(
  date: string,
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): boolean {
  const activeHabits = getActiveHabitsForDate(date, habits, dailyLogs);
  if (activeHabits.length === 0) return false;

  const log = dailyLogs[date];
  if (!log) return false;

  return activeHabits.every(h => log.habits[h.id]);
}

// ==========================================
// INSIGHTS
// ==========================================
export function calculateHabitInsights(
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): HabitInsight[] {
  const last7Days = getLast7Days();
  const insights: HabitInsight[] = [];

  habits.filter(h => h.isActive).forEach(habit => {
    let scheduled = 0;
    let completed = 0;

    last7Days.forEach(date => {
      if (isHabitEffectiveOnDate(habit, date, dailyLogs)) {
        scheduled++;
        const log = dailyLogs[date];
        if (log?.habits[habit.id]) {
          completed++;
        }
      }
    });

    if (scheduled > 0) {
      insights.push({
        name: habit.name,
        rate: Math.round((completed / scheduled) * 100),
        completed,
        scheduled,
      });
    }
  });

  return insights;
}

// ==========================================
// STREAK LOGIC
// ==========================================
export function calculateStreak(
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): { currentStreak: number; bestStreak: number } {
  const today = getToday();
  let streak = 0;
  const d = new Date(today + 'T00:00:00');

  const todayStatus = getDayStatus(today, habits, dailyLogs);
  if (todayStatus === 'yellow' || todayStatus === 'green' || todayStatus === 'perfect') {
    streak = 1;
    d.setDate(d.getDate() - 1);
  } else {
    d.setDate(d.getDate() - 1);
  }

  for (let i = 0; i < 365; i++) {
    const dateStr = toLocalDateString(d);
    const status = getDayStatus(dateStr, habits, dailyLogs);
    if (status === 'yellow' || status === 'green' || status === 'perfect') {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }

  return { currentStreak: streak, bestStreak: streak };
}

// ==========================================
// CALENDAR HELPERS
// ==========================================
export function calculateMonthlyComparison(
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>
): MonthData[] {
  const months: MonthData[] = [];
  const today = new Date();
  const todayStr = getToday();

  for (let i = 0; i < 12; i++) {
    const d = new Date(today.getFullYear(), i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();

    let totalPercent = 0;
    let daysWithData = 0;

    for (let day = 1; day <= lastDay; day++) {
      const dateStr = toLocalDateString(new Date(year, month, day));
      if (dateStr > todayStr) break;
      const activeHabits = getActiveHabitsForDate(dateStr, habits, dailyLogs);
      if (activeHabits.length === 0) continue;
      const log = dailyLogs[dateStr];
      if (!log?.habits || Object.keys(log.habits).length === 0) continue;
      const percent = getDayPercent(dateStr, habits, dailyLogs);
      totalPercent += percent;
      daysWithData++;
    }

    const avg = daysWithData > 0 ? Math.round(totalPercent / daysWithData) : 0;
    const label = d.toLocaleDateString('en-US', { month: 'short' });

    months.push({ label, avg, daysWithData });
  }

  return months;
}

export function calculateAllTimeStats(
  habits: Habit[],
  dailyLogs: Record<string, DailyLog>,
  bestStreak: number
): AllTimeStats {
  const todayStr = getToday();
  let greenDays = 0;
  let perfectDays = 0;

  Object.keys(dailyLogs).forEach(date => {
    if (date > todayStr) return;
    const activeHabits = getActiveHabitsForDate(date, habits, dailyLogs);
    if (activeHabits.length === 0) return;
    const percent = getDayPercent(date, habits, dailyLogs);
    if (percent >= CONFIG.GREEN_THRESHOLD) greenDays++;
    if (percent === 100) perfectDays++;
  });

  return { bestStreak, greenDays, perfectDays };
}
