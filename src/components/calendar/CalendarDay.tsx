'use client';

import { useCallback } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { getDayPercent, getDayStatus, getToday } from '@/lib/utils';

interface CalendarDayProps {
  date: string;
  dayNumber: number;
  isOtherMonth: boolean;
}

export default function CalendarDay({ date, dayNumber, isOtherMonth }: CalendarDayProps) {
  const habits = useHabitStore((s) => s.habits);
  const dailyLogs = useHabitStore((s) => s.dailyLogs);
  const openDayDetail = useHabitStore((s) => s.openDayDetail);

  const today = getToday();
  const isToday = date === today;
  const isFuture = date > today;
  const status = getDayStatus(date, habits, dailyLogs);
  const percent = getDayPercent(date, habits, dailyLogs);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (isFuture) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const top = rect.bottom + 8;
      const left = Math.min(rect.left, window.innerWidth - 300);
      openDayDetail(date, { top, left });
    },
    [date, isFuture, openDayDetail]
  );

  // Build indicator content
  let indicatorContent: string | null = null;
  if (!isFuture) {
    if (status === 'perfect') {
      indicatorContent = '\u2605';
    } else if (status === 'green' || status === 'yellow') {
      indicatorContent = `${percent}%`;
    }
  }

  // Indicator background color
  const indicatorBgMap: Record<string, string> = {
    perfect: 'var(--green)',
    green: 'var(--green)',
    yellow: 'var(--yellow)',
    none: 'var(--bg)',
  };

  // Indicator text color
  const indicatorColorMap: Record<string, string> = {
    perfect: 'white',
    green: 'white',
    yellow: 'white',
    none: 'var(--text-muted)',
  };

  return (
    <div
      onClick={handleClick}
      style={{
        aspectRatio: '1',
        padding: '8px',
        borderRight: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4px',
        transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: isFuture && !isOtherMonth ? 'default' : 'pointer',
        position: 'relative',
        opacity: isOtherMonth ? 0.25 : 1,
        background: isToday ? 'var(--accent-glow)' : undefined,
      }}
      onMouseEnter={(e) => {
        if (!isOtherMonth) {
          e.currentTarget.style.background = isToday
            ? 'var(--accent-glow)'
            : 'var(--card-hover)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = isToday
          ? 'var(--accent-glow)'
          : '';
      }}
    >
      {/* Today border highlight */}
      {isToday && (
        <span
          style={{
            position: 'absolute',
            inset: '4px',
            border: '2px solid var(--accent)',
            borderRadius: '10px',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Day number */}
      <span
        style={{
          fontSize: '0.875rem',
          fontWeight: 600,
        }}
      >
        {dayNumber}
      </span>

      {/* Status indicator */}
      {!isFuture && status !== 'future' && (
        <div
          style={{
            width: '24px',
            height: '24px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: status === 'perfect' ? '0.8rem' : '0.625rem',
            fontWeight: 700,
            background: indicatorBgMap[status] || 'var(--bg)',
            color: indicatorColorMap[status] || 'var(--text-muted)',
          }}
        >
          {indicatorContent}
        </div>
      )}
    </div>
  );
}
