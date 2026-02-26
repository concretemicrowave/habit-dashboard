'use client';

import { useMemo, useCallback, useRef } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import {
  getToday,
  calculateDailyXP,
  getCompletedCount,
  getActiveHabitsForDate,
  isHabitActiveOnDay,
} from '@/lib/utils';
import { PlusIcon, MenuIcon } from '@/components/ui/icons';
import SectionGroup from './SectionGroup';
import type { Habit } from '@/lib/types';

export default function HabitsCard() {
  const habits = useHabitStore((s) => s.habits);
  const dailyLogs = useHabitStore((s) => s.dailyLogs);
  const sections = useHabitStore((s) => s.sections);

  const toggleHabit = useHabitStore((s) => s.toggleHabit);
  const toggleDayOverride = useHabitStore((s) => s.toggleDayOverride);
  const addHabit = useHabitStore((s) => s.addHabit);
  const editHabit = useHabitStore((s) => s.editHabit);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);
  const toggleSubtask = useHabitStore((s) => s.toggleSubtask);
  const openSectionModal = useHabitStore((s) => s.openSectionModal);
  const moveHabitToSection = useHabitStore((s) => s.moveHabitToSection);

  const dragHabitIdRef = useRef<string | null>(null);

  const today = getToday();
  const todayLog = dailyLogs[today] ?? null;

  const activeHabits = useMemo(
    () => habits.filter((h) => h.isActive),
    [habits]
  );

  const todayXP = useMemo(
    () => calculateDailyXP(today, habits, dailyLogs),
    [today, habits, dailyLogs]
  );

  const activeHabitsForDate = useMemo(
    () => getActiveHabitsForDate(today, habits, dailyLogs),
    [today, habits, dailyLogs]
  );

  const completedCount = useMemo(
    () => getCompletedCount(today, habits, dailyLogs),
    [today, habits, dailyLogs]
  );

  const totalCount = activeHabitsForDate.length;

  // Group habits by section
  const groupedHabits = useMemo(() => {
    const sorted = [...sections].sort((a, b) => a.sortOrder - b.sortOrder);
    return sorted.map((section) => ({
      section,
      habits: activeHabits
        .filter((h) => h.sectionId === section.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));
  }, [sections, activeHabits]);

  const isHabitScheduledToday = useCallback(
    (habit: Habit) => isHabitActiveOnDay(habit, today),
    [today]
  );

  const isHabitEffective = useCallback(
    (habit: Habit) => {
      const log = dailyLogs[today];
      if (log?.overrides) {
        if (log.overrides[habit.id] === 'added') return true;
        if (log.overrides[habit.id] === 'removed') return false;
      }
      return isHabitActiveOnDay(habit, today);
    },
    [dailyLogs, today]
  );

  // Drag and drop handlers
  const handleDragStart = useCallback(
    (e: React.DragEvent, habitId: string) => {
      dragHabitIdRef.current = habitId;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', habitId);
      // Add dragging visual
      const target = e.currentTarget as HTMLElement;
      requestAnimationFrame(() => {
        target.style.opacity = '0.4';
      });
    },
    []
  );

  const handleDragEnd = useCallback((e: React.DragEvent) => {
    const target = e.currentTarget as HTMLElement;
    target.style.opacity = '1';
    dragHabitIdRef.current = null;
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, sectionId: string) => {
      e.preventDefault();
      const habitId = dragHabitIdRef.current || e.dataTransfer.getData('text/plain');
      if (habitId) {
        moveHabitToSection(habitId, sectionId);
      }
      dragHabitIdRef.current = null;
    },
    [moveHabitToSection]
  );

  return (
    <section
      style={{
        background: 'var(--card)',
        borderRadius: 'var(--radius)',
        padding: 28,
        boxShadow: 'var(--shadow)',
        transition: 'box-shadow 0.3s ease, transform 0.3s ease',
        animation: 'fadeUp 0.5s ease-out both',
        animationDelay: '0.1s',
      }}
    >
      {/* Card Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 0,
        }}
      >
        <h2
          style={{
            fontSize: '1.25rem',
            fontWeight: 700,
            letterSpacing: '-0.02em',
          }}
        >
          Today&apos;s Habits
        </h2>
        <div className="flex items-center gap-2">
          {/* Manage Sections button */}
          <button
            onClick={openSectionModal}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '6px 12px',
              background: 'transparent',
              border: '1px solid var(--border)',
              borderRadius: 999,
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--text-muted)',
              cursor: 'pointer',
              transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              fontFamily: 'inherit',
            }}
          >
            <MenuIcon className="w-3 h-3" />
            Sections
          </button>

          {/* Add Habit button */}
          <button
            onClick={addHabit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              background: 'var(--text-primary)',
              color: 'var(--card)',
              border: 'none',
              borderRadius: 999,
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              fontFamily: 'inherit',
            }}
          >
            <PlusIcon className="w-[14px] h-[14px]" />
            Add Habit
          </button>
        </div>
      </div>

      {/* Meta row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '14px 0 16px',
          borderBottom: '1px solid var(--border)',
          marginBottom: 4,
        }}
      >
        <span
          style={{
            fontSize: '1.375rem',
            fontWeight: 700,
            color: 'var(--accent)',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          {todayXP}
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 500,
              color: 'var(--text-muted)',
            }}
          >
            XP
          </span>
        </span>
        <span
          style={{
            fontSize: '0.8125rem',
            color: 'var(--text-muted)',
            fontWeight: 500,
          }}
        >
          {completedCount} of {totalCount} habits
        </span>
      </div>

      {/* Section groups */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {groupedHabits.map(({ section, habits: sectionHabits }) => (
          <SectionGroup
            key={section.id}
            section={section}
            habits={sectionHabits}
            todayLog={todayLog}
            onToggle={toggleHabit}
            onToggleOverride={toggleDayOverride}
            onEdit={editHabit}
            onDelete={deleteHabit}
            onToggleSubtask={toggleSubtask}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDrop={handleDrop}
            isHabitScheduledToday={isHabitScheduledToday}
            isHabitEffective={isHabitEffective}
          />
        ))}
      </div>
    </section>
  );
}
