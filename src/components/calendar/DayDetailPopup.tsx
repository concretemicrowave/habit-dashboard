'use client';

import { useEffect, useRef, useCallback, useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import {
  formatDate,
  calculateDailyXP,
  isHabitEffectiveOnDate,
} from '@/lib/utils';
import { CheckIcon } from '@/components/ui/icons';

export default function DayDetailPopup() {
  const habits = useHabitStore((s) => s.habits);
  const dailyLogs = useHabitStore((s) => s.dailyLogs);
  const dayDetailOpen = useHabitStore((s) => s.ui.dayDetailOpen);
  const dayDetailDate = useHabitStore((s) => s.ui.dayDetailDate);
  const dayDetailPosition = useHabitStore((s) => s.ui.dayDetailPosition);
  const closeDayDetail = useHabitStore((s) => s.closeDayDetail);

  const popupRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest('[data-calendar-day]')
      ) {
        closeDayDetail();
      }
    },
    [closeDayDetail]
  );

  useEffect(() => {
    if (dayDetailOpen) {
      // Delay listener to avoid catching the opening click
      const timeout = setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
      }, 0);
      return () => {
        clearTimeout(timeout);
        document.removeEventListener('click', handleClickOutside);
      };
    }
  }, [dayDetailOpen, handleClickOutside]);

  // Computed data for the selected date
  const dateStr = dayDetailDate || '';
  const log = dailyLogs[dateStr] || { habits: {}, subtasks: {} };
  const xp = useMemo(
    () => (dateStr ? calculateDailyXP(dateStr, habits, dailyLogs) : 0),
    [dateStr, habits, dailyLogs]
  );
  // All active habits sorted by XP descending
  const allActiveHabits = useMemo(
    () =>
      habits
        .filter((h) => h.isActive)
        .sort((a, b) => b.xpValue - a.xpValue),
    [habits]
  );

  if (!dayDetailOpen || !dayDetailDate || !dayDetailPosition) {
    return null;
  }

  const formattedDate = formatDate(dayDetailDate);

  return (
    <div
      ref={popupRef}
      style={{
        position: 'fixed',
        top: dayDetailPosition.top,
        left: dayDetailPosition.left,
        background: 'var(--card)',
        borderRadius: 'var(--radius)',
        padding: '20px',
        boxShadow: 'var(--shadow-hover)',
        zIndex: 100,
        minWidth: '280px',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          paddingBottom: '12px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <span style={{ fontWeight: 700 }}>{formattedDate}</span>
        <span
          className="font-mono"
          style={{
            fontSize: '0.875rem',
            color: 'var(--accent)',
            fontWeight: 600,
          }}
        >
          {xp} XP
        </span>
      </div>

      {/* Habit list */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {allActiveHabits.map((habit) => {
          const isScheduled = isHabitEffectiveOnDate(habit, dateStr, dailyLogs);
          const isDone = !!log.habits[habit.id];
          const habitName = habit.name.split('\u2013')[0].trim();

          if (!isScheduled) {
            // Not-scheduled habit row
            return (
              <div
                key={habit.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.8125rem',
                  opacity: 0.5,
                  fontStyle: 'italic',
                }}
              >
                {/* Missed check box */}
                <div
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                  }}
                />
                <span>{habitName} (not scheduled)</span>
              </div>
            );
          }

          // Scheduled habit row
          const subtaskLog =
            (log.subtasks && log.subtasks[habit.id]) || {};

          return (
            <div key={habit.id}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.8125rem',
                }}
              >
                {/* Check indicator */}
                <div
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    ...(isDone
                      ? { background: 'var(--accent)', color: 'white' }
                      : {
                          background: 'var(--bg)',
                          border: '1px solid var(--border)',
                        }),
                  }}
                >
                  {isDone && (
                    <CheckIcon className="w-[10px] h-[10px]" />
                  )}
                </div>
                <span>{habitName}</span>
              </div>

              {/* Subtasks under completed habits */}
              {isDone &&
                habit.subtasks &&
                habit.subtasks.length > 0 &&
                habit.subtasks.map((st) => {
                  const stDone = !!subtaskLog[st.id];
                  return (
                    <div
                      key={st.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '0.8rem',
                        paddingLeft: '24px',
                        opacity: 0.8,
                        marginTop: '4px',
                      }}
                    >
                      <div
                        style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          ...(stDone
                            ? { background: 'var(--accent)', color: 'white' }
                            : {
                                background: 'var(--bg)',
                                border: '1px solid var(--border)',
                              }),
                        }}
                      >
                        {stDone && (
                          <CheckIcon className="w-[10px] h-[10px]" />
                        )}
                      </div>
                      <span>
                        {st.name} (+{st.xpBonus} XP)
                      </span>
                    </div>
                  );
                })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
