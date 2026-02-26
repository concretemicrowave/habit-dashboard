'use client';

import { useCallback, useState } from 'react';
import type { Habit, DailyLog, Section } from '@/lib/types';
import HabitItem from './HabitItem';

interface SectionGroupProps {
  section: Section;
  habits: Habit[];
  todayLog: DailyLog | null;
  onToggle: (id: string) => void;
  onToggleOverride: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleSubtask: (habitId: string, subtaskId: string) => void;
  onDragStart: (e: React.DragEvent, habitId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, sectionId: string) => void;
  isHabitScheduledToday: (habit: Habit) => boolean;
  isHabitEffective: (habit: Habit) => boolean;
}

export default function SectionGroup({
  section,
  habits,
  todayLog,
  onToggle,
  onToggleOverride,
  onEdit,
  onDelete,
  onToggleSubtask,
  onDragStart,
  onDragEnd,
  onDrop,
  isHabitScheduledToday,
  isHabitEffective,
}: SectionGroupProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    // Only set drag over to false if leaving the container entirely
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setIsDragOver(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      onDrop(e, section.id);
    },
    [onDrop, section.id]
  );

  return (
    <div style={{ marginTop: 4 }}>
      {/* Section header row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 4px 6px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--text-muted)',
          }}
        >
          {section.name}
        </span>
        <span
          style={{
            fontSize: '0.6875rem',
            color: 'var(--text-muted)',
            background: 'var(--bg)',
            padding: '1px 8px',
            borderRadius: 999,
            fontWeight: 600,
          }}
        >
          {habits.length}
        </span>
      </div>

      {/* Section habits container (drop zone) */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          minHeight: 2,
          transition: 'background 0.2s ease',
          background: isDragOver ? 'var(--accent-glow)' : 'transparent',
          borderRadius: isDragOver ? 'var(--radius-xs)' : 0,
        }}
      >
        {habits.length === 0 ? (
          <div
            style={{
              padding: '8px 4px',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              fontStyle: 'italic',
            }}
          >
            No habits in this section
          </div>
        ) : (
          habits.map((habit) => {
            const isCompleted = !!todayLog?.habits[habit.id];
            const scheduledToday = isHabitScheduledToday(habit);
            const overrideType = todayLog?.overrides?.[habit.id] ?? null;
            const isOverridden = !!overrideType;
            const subtaskStates = todayLog?.subtasks?.[habit.id] ?? {};

            return (
              <HabitItem
                key={habit.id}
                habit={habit}
                isCompleted={isCompleted}
                isScheduledToday={scheduledToday}
                isOverridden={isOverridden}
                overrideType={overrideType}
                subtaskStates={subtaskStates}
                onToggle={onToggle}
                onToggleOverride={onToggleOverride}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleSubtask={onToggleSubtask}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
