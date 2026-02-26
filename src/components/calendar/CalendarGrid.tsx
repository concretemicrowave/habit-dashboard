'use client';

import { useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { toLocalDateString } from '@/lib/utils';
import CalendarDay from './CalendarDay';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarGrid() {
  const calendarMonth = useHabitStore((s) => s.ui.calendarMonth);
  const calendarYear = useHabitStore((s) => s.ui.calendarYear);

  const days = useMemo(() => {
    const year = calendarYear;
    const month = calendarMonth;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // Monday-based start: getDay() returns 0=Sun..6=Sat
    // We want Mon=0, Tue=1, ... Sun=6
    let startDay = firstDay.getDay() - 1;
    if (startDay < 0) startDay = 6;

    const daysInMonth = lastDay.getDate();
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    const cells: { date: string; dayNumber: number; isOtherMonth: boolean }[] = [];

    // Previous month filler days
    for (let i = startDay - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      const date = toLocalDateString(new Date(year, month - 1, day));
      cells.push({ date, dayNumber: day, isOtherMonth: true });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = toLocalDateString(new Date(year, month, day));
      cells.push({ date, dayNumber: day, isOtherMonth: false });
    }

    // Next month filler days to complete the grid
    const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;
    const nextMonthDays = totalCells - startDay - daysInMonth;

    for (let day = 1; day <= nextMonthDays; day++) {
      const date = toLocalDateString(new Date(year, month + 1, day));
      cells.push({ date, dayNumber: day, isOtherMonth: true });
    }

    return cells;
  }, [calendarMonth, calendarYear]);

  return (
    <div
      style={{
        background: 'var(--card)',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow)',
      }}
    >
      {/* Weekday header row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          background: 'var(--bg)',
        }}
      >
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            style={{
              padding: '14px',
              textAlign: 'center',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--text-muted)',
              fontWeight: 600,
            }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar day cells */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
        }}
      >
        {days.map((cell, i) => (
          <CalendarDay
            key={`${cell.date}-${i}`}
            date={cell.date}
            dayNumber={cell.dayNumber}
            isOtherMonth={cell.isOtherMonth}
          />
        ))}
      </div>
    </div>
  );
}
