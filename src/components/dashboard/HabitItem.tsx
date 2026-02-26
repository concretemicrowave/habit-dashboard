'use client';

import { useState, useCallback } from 'react';
import type { Habit } from '@/lib/types';
import { getDayScheduleText } from '@/lib/utils';
import {
  CheckIcon,
  EditIcon,
  TrashIcon,
  DragIcon,
} from '@/components/ui/icons';

interface HabitItemProps {
  habit: Habit;
  isCompleted: boolean;
  isScheduledToday: boolean;
  isOverridden: boolean;
  overrideType: 'added' | 'removed' | null;
  subtaskStates: Record<string, boolean>;
  onToggle: (id: string) => void;
  onToggleOverride: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleSubtask: (habitId: string, subtaskId: string) => void;
  onDragStart: (e: React.DragEvent, habitId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
}

export default function HabitItem({
  habit,
  isCompleted,
  isScheduledToday,
  isOverridden,
  overrideType,
  subtaskStates,
  onToggle,
  onToggleOverride,
  onEdit,
  onDelete,
  onToggleSubtask,
  onDragStart,
  onDragEnd,
}: HabitItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [justToggled, setJustToggled] = useState(false);

  const isEffective =
    (isScheduledToday && overrideType !== 'removed') ||
    overrideType === 'added';
  const isNotToday = !isEffective;

  const handleToggle = useCallback(() => {
    if (!isEffective) return;
    onToggle(habit.id);
    setJustToggled(true);
    setTimeout(() => setJustToggled(false), 300);
  }, [habit.id, isEffective, onToggle]);

  const handleOverride = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onToggleOverride(habit.id);
    },
    [habit.id, onToggleOverride]
  );

  const hasSubtasks = habit.subtasks && habit.subtasks.length > 0;
  const showSubtasks = isCompleted && hasSubtasks;

  const scheduleText = getDayScheduleText(habit.activeDays);

  // Override button tooltip
  let overrideTitle = '';
  if (isScheduledToday && !overrideType) {
    overrideTitle = 'Skip today';
  } else if (!isScheduledToday && !overrideType) {
    overrideTitle = 'Add for today';
  } else if (overrideType) {
    overrideTitle = 'Undo override';
  }

  return (
    <>
      <div
        draggable
        onDragStart={(e) => onDragStart(e, habit.id)}
        onDragEnd={onDragEnd}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          display: 'grid',
          gridTemplateColumns: 'auto 1fr auto auto auto',
          alignItems: 'center',
          gap: 14,
          padding: isHovered ? '14px 12px 14px 38px' : '14px 4px',
          borderBottom: '1px solid var(--border)',
          transition:
            'padding 0.2s ease, margin 0.2s ease, background 0.2s ease',
          position: 'relative',
          opacity: isNotToday && !isOverridden ? 0.35 : 1,
          background: isHovered ? 'var(--card-hover)' : 'transparent',
          borderRadius: isHovered ? 'var(--radius-sm)' : 0,
          margin: isHovered ? '0 -8px' : 0,
          cursor: 'default',
        }}
      >
        {/* Drag handle */}
        <div
          style={{
            position: 'absolute',
            left: 10,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 20,
            height: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'grab',
            color: 'var(--text-muted)',
            opacity: isHovered ? 0.5 : 0,
            transition: 'opacity 0.2s ease',
            pointerEvents: isHovered ? 'auto' : 'none',
          }}
        >
          <DragIcon />
        </div>

        {/* Checkbox */}
        <div
          onClick={handleToggle}
          style={{
            width: 24,
            height: 24,
            border: isCompleted
              ? '2px solid var(--accent)'
              : '2px solid var(--border-strong)',
            borderRadius: 8,
            cursor: isEffective ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            background: isCompleted ? 'var(--accent)' : 'var(--card)',
            flexShrink: 0,
            animation: justToggled
              ? 'checkPop 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              : 'none',
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="3"
            style={{
              opacity: isCompleted ? 1 : 0,
              transform: isCompleted ? 'scale(1)' : 'scale(0)',
              transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        {/* Info */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            minWidth: 0,
          }}
        >
          <span
            style={{
              fontWeight: 600,
              fontSize: '0.9375rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              color: isCompleted ? 'var(--text-muted)' : 'inherit',
              textDecoration: isCompleted ? 'line-through' : 'none',
            }}
          >
            {habit.name}
          </span>
          <span
            style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
            }}
          >
            {scheduleText}
          </span>
        </div>

        {/* XP badge */}
        <span
          style={{
            padding: '4px 12px',
            background: isCompleted
              ? 'var(--bg)'
              : 'var(--accent-light)',
            borderRadius: 999,
            fontSize: '0.75rem',
            fontWeight: 600,
            color: isCompleted ? 'var(--text-muted)' : 'var(--accent)',
            whiteSpace: 'nowrap',
          }}
        >
          +{habit.xpValue} XP
        </span>

        {/* Override button */}
        <button
          onClick={handleOverride}
          title={overrideTitle}
          style={{
            width: 30,
            height: 30,
            border: 'none',
            background: 'transparent',
            borderRadius: 8,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: overrideType
              ? 'var(--accent)'
              : 'var(--text-muted)',
            transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            flexShrink: 0,
          }}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </button>

        {/* Action buttons (edit/delete) */}
        <div
          style={{
            display: 'flex',
            gap: 2,
            opacity: isHovered ? 1 : 0,
            transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(habit.id);
            }}
            style={{
              width: 30,
              height: 30,
              border: 'none',
              background: 'transparent',
              borderRadius: 8,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <EditIcon className="w-[15px] h-[15px]" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(habit.id);
            }}
            style={{
              width: 30,
              height: 30,
              border: 'none',
              background: 'transparent',
              borderRadius: 8,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <TrashIcon className="w-[15px] h-[15px]" />
          </button>
        </div>
      </div>

      {/* Subtask expansion */}
      {showSubtasks && (
        <div
          style={{
            padding: '6px 0 10px 42px',
            borderBottom: '1px solid var(--border)',
            animation: 'fadeUp 0.2s ease-out',
          }}
        >
          {habit.subtasks.map((st) => {
            const stCompleted = !!subtaskStates[st.id];
            return (
              <div
                key={st.id}
                onClick={() => onToggleSubtask(habit.id, st.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '5px 4px',
                  borderRadius: 'var(--radius-xs)',
                  transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: 'pointer',
                }}
              >
                {/* Subtask checkbox */}
                <div
                  style={{
                    width: 18,
                    height: 18,
                    border: stCompleted
                      ? '2px solid var(--accent)'
                      : '2px solid var(--border-strong)',
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: stCompleted
                      ? 'var(--accent)'
                      : 'var(--card)',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="3"
                    style={{
                      opacity: stCompleted ? 1 : 0,
                      transform: stCompleted
                        ? 'scale(1)'
                        : 'scale(0)',
                      transition:
                        '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>

                {/* Subtask name */}
                <span
                  style={{
                    fontSize: '0.8125rem',
                    color: stCompleted
                      ? 'var(--text-muted)'
                      : 'var(--text-secondary)',
                    fontWeight: 500,
                    textDecoration: stCompleted
                      ? 'line-through'
                      : 'none',
                  }}
                >
                  {st.name}
                </span>

                {/* Subtask XP */}
                <span
                  style={{
                    marginLeft: 'auto',
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    color: stCompleted
                      ? 'var(--text-muted)'
                      : 'var(--accent)',
                    background: stCompleted
                      ? 'var(--bg)'
                      : 'var(--accent-light)',
                    padding: '2px 8px',
                    borderRadius: 999,
                    whiteSpace: 'nowrap',
                  }}
                >
                  +{st.xpBonus} XP
                </span>
              </div>
            );
          })}
        </div>
      )}

    </>
  );
}
