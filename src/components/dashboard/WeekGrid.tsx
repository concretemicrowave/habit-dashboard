'use client';

import { useRef, useEffect, useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import {
  getToday,
  getWeekDates,
  calculateDailyXP,
  getTotalPossibleXPForDate,
  getDayPercent,
  getDayStatus,
} from '@/lib/utils';

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function WeekGrid() {
  const habits = useHabitStore((s) => s.habits);
  const dailyLogs = useHabitStore((s) => s.dailyLogs);
  const hasAnimated = useRef(false);

  useEffect(() => {
    hasAnimated.current = true;
  }, []);

  const today = getToday();
  const weekDates = useMemo(() => getWeekDates(), []);

  const columns = useMemo(() => {
    return weekDates.map((date, i) => {
      const xp = calculateDailyXP(date, habits, dailyLogs);
      const totalPossible = getTotalPossibleXPForDate(date, habits, dailyLogs);
      const percent = getDayPercent(date, habits, dailyLogs);
      const status = getDayStatus(date, habits, dailyLogs);
      const isToday = date === today;
      const isFuture = date > today;

      return {
        date,
        xp,
        totalPossible,
        percent,
        status,
        isToday,
        isFuture,
        label: DAY_LABELS[i],
      };
    });
  }, [weekDates, habits, dailyLogs, today]);

  const maxXP = useMemo(() => {
    const max = Math.max(...columns.map((c) => c.totalPossible), 1);
    return max;
  }, [columns]);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 0,
        height: 200,
        padding: 0,
      }}
    >
      {columns.map((col) => {
        const barHeightPercent =
          maxXP > 0 ? Math.max((col.xp / maxXP) * 100, col.xp > 0 ? 3 : 2) : 2;

        let barColor = 'var(--bar-default)';
        if (col.status === 'perfect' || col.status === 'green') {
          barColor = 'var(--accent)';
        } else if (col.status === 'yellow') {
          barColor = 'var(--warning)';
        }

        const shouldAnimate = !hasAnimated.current;

        return (
          <div
            key={col.date}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              height: '100%',
              gap: 0,
              opacity: col.isFuture ? 0.35 : 1,
            }}
          >
            {/* XP value above bar */}
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: col.isToday ? 700 : 600,
                color: col.isToday
                  ? 'var(--text-primary)'
                  : 'var(--text-muted)',
                height: 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                ...(col.isToday
                  ? {
                      background: 'var(--bg)',
                      padding: '0 10px',
                      borderRadius: 8,
                    }
                  : {}),
              }}
            >
              {col.xp}
            </div>

            {/* Bar track */}
            <div
              style={{
                flex: 1,
                width: '100%',
                maxWidth: 44,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                position: 'relative',
                padding: '0 4px',
              }}
            >
              {/* The bar itself */}
              <div
                style={{
                  width: '100%',
                  borderRadius: '8px 8px 6px 6px',
                  background: barColor,
                  height: `${barHeightPercent}%`,
                  minHeight: 4,
                  position: 'relative',
                  transformOrigin: 'bottom',
                  animation: shouldAnimate
                    ? 'growBar 0.8s cubic-bezier(0.4, 0, 0.2, 1) both'
                    : 'none',
                  transition:
                    'height 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                {/* Dot on top of bar */}
                <div
                  style={{
                    width: col.isToday ? 14 : 12,
                    height: col.isToday ? 14 : 12,
                    borderRadius: '50%',
                    background: col.isToday
                      ? 'var(--accent)'
                      : 'var(--text-primary)',
                    border: `3px solid var(--card)`,
                    position: 'absolute',
                    top: col.isToday ? -7 : -6,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 2,
                    transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    ...(col.isToday
                      ? {
                          boxShadow:
                            '0 0 0 3px var(--accent-glow)',
                        }
                      : {}),
                  }}
                />
              </div>
            </div>

            {/* Day label */}
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: col.isToday
                  ? 'var(--card)'
                  : 'var(--text-muted)',
                background: col.isToday
                  ? 'var(--text-primary)'
                  : 'transparent',
                marginTop: 10,
                transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                flexShrink: 0,
              }}
            >
              {col.label}
            </div>
          </div>
        );
      })}

    </div>
  );
}
